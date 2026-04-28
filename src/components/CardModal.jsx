import { useState, useEffect, useRef } from 'react'
import StarRating from './StarRating'
import { geocode } from '../utils/geocode'

const EMPTY = {
  title: '',
  address: '',
  rent: '',
  beds: '',
  baths: '',
  url: '',
  notes: '',
  score: 0,
  photos: [],
  lat: null,
  lng: null,
}

export default function CardModal({ card, prefillLatLng, onSave, onClose, onDelete }) {
  const [form, setForm] = useState(() => {
    const base = card ? { ...EMPTY, ...card } : { ...EMPTY }
    if (prefillLatLng && !base.lat) {
      base.lat = prefillLatLng.lat
      base.lng = prefillLatLng.lng
    }
    return base
  })
  const [geocoding, setGeocoding] = useState(false)
  const fileRef = useRef()
  const addressRef = useRef()

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  function set(field, value) {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  async function handleAddressBlur() {
    const addr = form.address.trim()
    if (!addr || form.lat) return
    setGeocoding(true)
    const result = await geocode(addr)
    setGeocoding(false)
    if (result) set('lat', result.lat) || set('lng', result.lng)
    if (result) setForm(prev => ({ ...prev, lat: result.lat, lng: result.lng }))
  }

  function handlePhotos(e) {
    const files = Array.from(e.target.files)
    files.forEach(file => {
      const reader = new FileReader()
      reader.onload = ev => {
        setForm(prev => ({ ...prev, photos: [...prev.photos, ev.target.result] }))
      }
      reader.readAsDataURL(file)
    })
  }

  function removePhoto(idx) {
    setForm(prev => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!form.title.trim()) return
    onSave(form)
    onClose()
  }

  const hasPinned = form.lat && form.lng

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50" onClick={onClose}>
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <h2 className="text-lg font-semibold text-slate-800">
            {card ? 'Edit Apartment' : 'Add Apartment'}
          </h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-2xl leading-none">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="px-6 py-4 flex flex-col gap-4">
          <Field label="Title *">
            <input
              autoFocus
              value={form.title}
              onChange={e => set('title', e.target.value)}
              placeholder="e.g. 2BR on Oak St"
              className="input"
              required
            />
          </Field>

          <Field label="Address">
            <div className="relative">
              <input
                ref={addressRef}
                value={form.address}
                onChange={e => { set('address', e.target.value); setForm(prev => ({ ...prev, lat: null, lng: null })) }}
                onBlur={handleAddressBlur}
                placeholder="123 Oak St, Chicago, IL"
                className="input pr-8"
              />
              {geocoding && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 text-xs">📍…</span>
              )}
              {hasPinned && !geocoding && (
                <span className="absolute right-2 top-1/2 -translate-y-1/2 text-emerald-500 text-xs" title="Location pinned on map">📍</span>
              )}
            </div>
            {hasPinned && (
              <p className="text-xs text-emerald-600 mt-0.5">Pinned on map</p>
            )}
            {prefillLatLng && !card && (
              <p className="text-xs text-blue-500 mt-0.5">Placed from map click</p>
            )}
          </Field>

          <div className="grid grid-cols-3 gap-3">
            <Field label="Rent / mo">
              <input
                type="number"
                value={form.rent}
                onChange={e => set('rent', e.target.value)}
                placeholder="1800"
                className="input"
              />
            </Field>
            <Field label="Beds">
              <input
                type="number"
                value={form.beds}
                onChange={e => set('beds', e.target.value)}
                placeholder="2"
                className="input"
              />
            </Field>
            <Field label="Baths">
              <input
                type="number"
                step="0.5"
                value={form.baths}
                onChange={e => set('baths', e.target.value)}
                placeholder="1"
                className="input"
              />
            </Field>
          </div>

          <Field label="Listing URL">
            <input
              type="url"
              value={form.url}
              onChange={e => set('url', e.target.value)}
              placeholder="https://..."
              className="input"
            />
          </Field>

          <Field label="Score">
            <StarRating value={form.score} onChange={v => set('score', v)} />
          </Field>

          <Field label="Notes">
            <textarea
              value={form.notes}
              onChange={e => set('notes', e.target.value)}
              placeholder="Pros, cons, things to remember..."
              rows={3}
              className="input resize-none"
            />
          </Field>

          <Field label="Photos">
            <div className="flex flex-wrap gap-2 mb-2">
              {form.photos.map((src, i) => (
                <div key={i} className="relative w-20 h-20">
                  <img src={src} alt="" className="w-full h-full object-cover rounded-lg" />
                  <button
                    type="button"
                    onClick={() => removePhoto(i)}
                    className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full w-5 h-5 text-xs flex items-center justify-center leading-none"
                  >
                    &times;
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              onClick={() => fileRef.current.click()}
              className="text-sm text-blue-600 hover:text-blue-800 underline"
            >
              + Add photos
            </button>
            <input ref={fileRef} type="file" accept="image/*" multiple className="hidden" onChange={handlePhotos} />
          </Field>

          <div className="flex gap-3 pt-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2.5 rounded-xl transition-colors"
            >
              {card ? 'Save Changes' : 'Add Apartment'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
          </div>
          {card && onDelete && (
            <button
              type="button"
              onClick={() => { if (confirm('Delete this apartment?')) onDelete() }}
              className="w-full text-sm text-red-500 hover:text-red-700 py-1 transition-colors"
            >
              Delete apartment
            </button>
          )}
        </form>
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
