import { useEffect, useRef } from 'react'

function slugifyForReddit(city) {
  return city.toLowerCase().replace(/[^a-z0-9]/g, '')
}

function buildLinks(city, state) {
  if (!city) return []
  const slug = slugifyForReddit(city)
  const cityState = state ? `${city}, ${state}` : city
  const q = encodeURIComponent(cityState)

  return [
    {
      label: `r/${slug} on Reddit`,
      hint: 'Local subreddit (Reddit will show search if it doesn\'t exist)',
      href: `https://www.reddit.com/r/${slug}/`,
      icon: '🟧',
    },
    {
      label: `Search Reddit for "${city} apartments"`,
      hint: 'Apartment-hunting threads, sublets, advice',
      href: `https://www.reddit.com/search/?q=${encodeURIComponent(`${city} apartments`)}&sort=new`,
      icon: '🔎',
    },
    {
      label: 'Wikipedia',
      hint: 'Overview, neighborhoods, demographics',
      href: `https://en.wikipedia.org/wiki/Special:Search?search=${q}`,
      icon: '📚',
    },
    {
      label: 'Niche',
      hint: 'Schools, neighborhoods, livability ratings',
      href: `https://www.niche.com/places-to-live/search/best-places-to-live/?q=${q}`,
      icon: '🏘️',
    },
    {
      label: 'City-Data',
      hint: 'Demographics, crime, real estate stats',
      href: `https://www.city-data.com/search/?q=${q}`,
      icon: '📊',
    },
    {
      label: 'Walk Score',
      hint: 'Walkability, transit, bike scores',
      href: `https://www.walkscore.com/score/loc/lat=&lng=&street=&city=${encodeURIComponent(city)}&state=${encodeURIComponent(state || '')}`,
      icon: '🚶',
    },
    {
      label: 'Numbeo',
      hint: 'Cost of living, rent estimates',
      href: `https://www.numbeo.com/cost-of-living/in/${encodeURIComponent(city.replace(/\s+/g, '-'))}`,
      icon: '💵',
    },
  ]
}

export default function CityInfo({ city, state, onClose }) {
  const ref = useRef()

  useEffect(() => {
    function onKey(e) { if (e.key === 'Escape') onClose() }
    function onClick(e) { if (ref.current && !ref.current.contains(e.target)) onClose() }
    window.addEventListener('keydown', onKey)
    window.addEventListener('mousedown', onClick)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('mousedown', onClick)
    }
  }, [onClose])

  const links = buildLinks(city, state)

  return (
    <div
      ref={ref}
      className="absolute top-[60px] right-3 z-20 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200/60 overflow-hidden"
    >
      <div className="px-4 py-3 border-b border-slate-100">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-800">
            {city ? `About ${city}` : 'City info'}
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">&times;</button>
        </div>
        {state && <p className="text-xs text-slate-500 mt-0.5">{state}</p>}
      </div>

      {!city ? (
        <div className="p-4 text-sm text-slate-500">
          Pick a location first to see local resources.
        </div>
      ) : (
        <ul className="max-h-[60vh] overflow-y-auto py-1">
          {links.map(link => (
            <li key={link.label}>
              <a
                href={link.href}
                target="_blank"
                rel="noreferrer"
                className="flex items-start gap-3 px-4 py-2.5 hover:bg-slate-50 transition-colors"
              >
                <span className="text-lg leading-none mt-0.5">{link.icon}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-slate-800 truncate">{link.label}</span>
                  <span className="block text-xs text-slate-500 truncate">{link.hint}</span>
                </span>
                <span className="text-slate-300 text-xs mt-1">↗</span>
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
