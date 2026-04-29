import { useState, useEffect, useRef, useMemo, lazy, Suspense } from 'react'
import { geocode, searchPlaces, reverseGeocode } from '../utils/geocode'
import { COUNTRIES, LANGUAGES, countriesByLanguage } from '../data/countries'

const WorldPicker = lazy(() => import('./WorldPicker'))

const ALLOWED = /^[\p{L}\p{N}\s,.\-']+$/u
const HAS_LETTER = /\p{L}/u

function validate(raw) {
  const value = raw.trim()
  if (!value) return ''
  if (value.length < 2) return 'That looks too short.'
  if (value.length > 100) return 'That looks too long.'
  if (!ALLOWED.test(value)) return "Only letters, numbers, spaces, and , . - ' are allowed."
  if (!HAS_LETTER.test(value) && !/^\d{5}(-\d{4})?$/.test(value)) {
    return 'Include a city name or use a 5-digit zip code.'
  }
  return ''
}

function shortLabel(result) {
  return [result.city, result.state, result.country].filter(Boolean).join(', ') || result.label
}

function formatPopulation(n) {
  if (!n) return ''
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}M`
  if (n >= 1_000) return `${(n / 1_000).toFixed(0)}k`
  return String(n)
}

const POPULATION_OPTIONS = [
  { value: 0, label: 'Any size' },
  { value: 50_000, label: '50k+' },
  { value: 250_000, label: '250k+' },
  { value: 1_000_000, label: '1M+' },
  { value: 5_000_000, label: '5M+' },
]

export default function LocationPrompt({ onConfirm }) {
  const [query, setQuery] = useState('')
  const [touched, setTouched] = useState(false)
  const [serverError, setServerError] = useState('')
  const [suggestions, setSuggestions] = useState([])
  const [openSuggestions, setOpenSuggestions] = useState(false)
  const [highlight, setHighlight] = useState(-1)
  const [suggesting, setSuggesting] = useState(false)
  const [confirming, setConfirming] = useState(false)

  const [country, setCountry] = useState('')
  const [language, setLanguage] = useState('')
  const [minPopulation, setMinPopulation] = useState(0)

  const [selected, setSelected] = useState(null)
  const [pin, setPin] = useState(null)
  const [flyTarget, setFlyTarget] = useState(null)
  const [reversing, setReversing] = useState(false)

  const abortRef = useRef(null)
  const reverseAbortRef = useRef(null)
  const containerRef = useRef(null)

  const validationError = validate(query)
  const showError = touched && validationError
  const displayError = serverError || (showError ? validationError : '')

  // Country options narrow down based on selected language.
  const visibleCountries = useMemo(() => {
    if (!language) return COUNTRIES
    return countriesByLanguage(language)
  }, [language])

  // Reset the country if it's no longer valid under the language filter.
  useEffect(() => {
    if (country && !visibleCountries.some(c => c.code === country)) setCountry('')
  }, [country, visibleCountries])

  // Active country filter for the geocoder: explicit pick > language inference.
  const activeCountryCodes = useMemo(() => {
    if (country) return [country]
    if (language) return countriesByLanguage(language).map(c => c.code)
    return null
  }, [country, language])

  // Debounced suggestion fetch.
  useEffect(() => {
    const value = query.trim()
    if (validationError || value.length < 3) {
      setSuggestions([])
      setSuggesting(false)
      if (abortRef.current) abortRef.current.abort()
      return
    }
    const handle = setTimeout(async () => {
      if (abortRef.current) abortRef.current.abort()
      const ctrl = new AbortController()
      abortRef.current = ctrl
      setSuggesting(true)
      try {
        const results = await searchPlaces(value, {
          signal: ctrl.signal,
          countryCodes: activeCountryCodes,
          minPopulation: minPopulation || undefined,
        })
        setSuggestions(results)
        setHighlight(results.length ? 0 : -1)
        setOpenSuggestions(true)
      } catch (err) {
        if (err.name !== 'AbortError') setSuggestions([])
      } finally {
        setSuggesting(false)
      }
    }, 300)
    return () => clearTimeout(handle)
  }, [query, validationError, activeCountryCodes, minPopulation])

  // Close dropdown on outside click.
  useEffect(() => {
    function onClick(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpenSuggestions(false)
      }
    }
    window.addEventListener('mousedown', onClick)
    return () => window.removeEventListener('mousedown', onClick)
  }, [])

  function pick(result) {
    setOpenSuggestions(false)
    setSuggestions([])
    setQuery(shortLabel(result))
    setSelected(result)
    setPin({ lat: result.lat, lng: result.lng })
    setFlyTarget({ lat: result.lat, lng: result.lng, zoom: 10 })
    setServerError('')
  }

  async function handleMapClick({ lat, lng }) {
    setPin({ lat, lng })
    setOpenSuggestions(false)
    setReversing(true)
    setServerError('')
    if (reverseAbortRef.current) reverseAbortRef.current.abort()
    const ctrl = new AbortController()
    reverseAbortRef.current = ctrl
    try {
      const result = await reverseGeocode(lat, lng, { signal: ctrl.signal })
      if (result) {
        setSelected(result)
        setQuery(shortLabel(result))
      } else {
        setSelected(null)
        setServerError("Couldn't identify a place at that point.")
      }
    } catch (err) {
      if (err.name !== 'AbortError') setServerError("Couldn't identify that point.")
    } finally {
      setReversing(false)
    }
  }

  async function handleSearchSubmit() {
    setTouched(true)
    if (validationError || !query.trim()) return
    if (highlight >= 0 && suggestions[highlight]) {
      pick(suggestions[highlight])
      return
    }
    setServerError('')
    const result = await geocode(query, { countryCodes: activeCountryCodes })
    if (!result) {
      setServerError("Couldn't find that location. Try a city name or zip code.")
      return
    }
    pick(result)
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter') {
      e.preventDefault()
      handleSearchSubmit()
      return
    }
    if (!openSuggestions || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlight(h => (h + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlight(h => (h <= 0 ? suggestions.length - 1 : h - 1))
    } else if (e.key === 'Escape') {
      setOpenSuggestions(false)
    }
  }

  function handleConfirm() {
    if (!selected) return
    setConfirming(true)
    onConfirm(selected)
  }

  const showDropdown = openSuggestions && (suggesting || suggestions.length > 0) && !validationError

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl my-auto">
        <div className="p-6 sm:p-7">
          <div className="text-center mb-5">
            <div className="text-4xl mb-2">🗺️</div>
            <h1 className="text-2xl font-bold text-slate-800">Where are you searching?</h1>
            <p className="text-slate-500 text-sm mt-1">
              Type a city, pick from suggestions, or click the map to drop a pin.
            </p>
          </div>

          <div ref={containerRef} className="relative mb-3">
            <input
              autoFocus
              value={query}
              onChange={e => { setQuery(e.target.value); setServerError(''); setSelected(null) }}
              onBlur={() => setTouched(true)}
              onFocus={() => { if (suggestions.length) setOpenSuggestions(true) }}
              onKeyDown={handleKeyDown}
              placeholder="e.g. Chicago, IL"
              aria-invalid={Boolean(displayError)}
              aria-autocomplete="list"
              aria-expanded={showDropdown}
              role="combobox"
              autoComplete="off"
              className={`input text-base py-3 pr-9 ${displayError ? 'border-red-400 focus:!border-red-400' : ''}`}
            />
            {suggesting && (
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">…</span>
            )}
            {showDropdown && (
              <ul
                role="listbox"
                className="absolute left-0 right-0 top-full mt-1 bg-white border border-slate-200 rounded-xl shadow-lg overflow-hidden max-h-64 overflow-y-auto z-10"
              >
                {suggestions.length === 0 && suggesting && (
                  <li className="px-3 py-2 text-sm text-slate-400">Searching…</li>
                )}
                {suggestions.map((s, i) => (
                  <li key={s.placeId ?? i} role="option" aria-selected={i === highlight}>
                    <button
                      type="button"
                      onMouseDown={e => e.preventDefault()}
                      onMouseEnter={() => setHighlight(i)}
                      onClick={() => pick(s)}
                      className={`w-full text-left px-3 py-2 transition-colors ${
                        i === highlight ? 'bg-blue-50' : 'hover:bg-slate-50'
                      }`}
                    >
                      <div className="flex items-baseline justify-between gap-3">
                        <div className="text-sm font-medium text-slate-800 truncate">{shortLabel(s)}</div>
                        {s.population != null && (
                          <div className="text-xs text-slate-500 shrink-0">{formatPopulation(s.population)}</div>
                        )}
                      </div>
                      <div className="text-xs text-slate-400 truncate">{s.label}</div>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-3">
            <Field label="Country">
              <select
                value={country}
                onChange={e => setCountry(e.target.value)}
                className="input"
              >
                <option value="">Any country</option>
                {visibleCountries.map(c => (
                  <option key={c.code} value={c.code}>{c.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Official language">
              <select
                value={language}
                onChange={e => setLanguage(e.target.value)}
                className="input"
              >
                <option value="">Any language</option>
                {LANGUAGES.map(l => (
                  <option key={l.code} value={l.code}>{l.name}</option>
                ))}
              </select>
            </Field>
            <Field label="Population">
              <select
                value={minPopulation}
                onChange={e => setMinPopulation(Number(e.target.value))}
                className="input"
              >
                {POPULATION_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </Field>
          </div>

          <Suspense fallback={<div className="rounded-xl border border-slate-200 h-72 flex items-center justify-center text-slate-400 text-sm">Loading map…</div>}>
            <WorldPicker pin={pin} flyTarget={flyTarget} onPick={handleMapClick} />
          </Suspense>

          <div className="mt-4 min-h-[2.5rem] flex items-center justify-between gap-3">
            <div className="text-sm text-slate-600 flex-1 min-w-0">
              {reversing && <span className="text-slate-400">Identifying location…</span>}
              {!reversing && selected && (
                <span className="flex items-center gap-2 truncate">
                  <span className="text-emerald-500">📍</span>
                  <span className="truncate">
                    <span className="font-medium text-slate-800">{shortLabel(selected)}</span>
                    {selected.population != null && (
                      <span className="text-slate-500"> · {formatPopulation(selected.population)} people</span>
                    )}
                  </span>
                </span>
              )}
              {!reversing && !selected && !displayError && (
                <span className="text-slate-400">Pick a location to continue.</span>
              )}
              {displayError && <span className="text-red-500">{displayError}</span>}
            </div>
          </div>

          <button
            onClick={handleConfirm}
            disabled={!selected || confirming}
            className="w-full mt-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {confirming ? 'Loading…' : 'Use this location'}
          </button>
          <p className="text-[11px] text-slate-400 text-center mt-2">
            Population data shown when available from OpenStreetMap.
          </p>
        </div>
      </div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">{label}</span>
      {children}
    </label>
  )
}
