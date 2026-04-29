const SEARCH = 'https://nominatim.openstreetmap.org/search'
const REVERSE = 'https://nominatim.openstreetmap.org/reverse'

const COMMON_HEADERS = { 'Accept-Language': 'en', 'User-Agent': 'AptBoard/1.0' }

function normalize(item) {
  const addr = item.address || {}
  const city = addr.city || addr.town || addr.village || addr.hamlet || addr.suburb || addr.county || ''
  const popRaw = item.extratags?.population ?? item.extratags?.['population:total'] ?? null
  const population = popRaw && /^\d/.test(popRaw) ? Number(popRaw.replace(/[^0-9]/g, '')) : null
  return {
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    label: item.display_name,
    city,
    state: addr.state || '',
    country: addr.country || '',
    countryCode: (addr.country_code || '').toLowerCase(),
    population,
    placeId: item.place_id,
  }
}

export async function geocode(query, { countryCodes } = {}) {
  const params = new URLSearchParams({ q: query, format: 'json', limit: '1', addressdetails: '1', extratags: '1' })
  if (countryCodes?.length) params.set('countrycodes', countryCodes.join(','))
  const res = await fetch(`${SEARCH}?${params}`, { headers: COMMON_HEADERS })
  const data = await res.json()
  if (!data.length) return null
  return normalize(data[0])
}

export async function searchPlaces(query, { signal, limit = 6, countryCodes, minPopulation } = {}) {
  const params = new URLSearchParams({ q: query, format: 'json', limit: String(limit), addressdetails: '1', extratags: '1' })
  if (countryCodes?.length) params.set('countrycodes', countryCodes.join(','))
  const res = await fetch(`${SEARCH}?${params}`, { headers: COMMON_HEADERS, signal })
  const data = await res.json()
  let results = data.map(normalize).filter(r => r.city || /^\d{5}/.test(query.trim()))
  if (minPopulation) {
    results = results.filter(r => r.population == null || r.population >= minPopulation)
  }
  return results
}

export async function reverseGeocode(lat, lng, { signal } = {}) {
  const params = new URLSearchParams({
    lat: String(lat), lon: String(lng),
    format: 'json', addressdetails: '1', extratags: '1', zoom: '10',
  })
  const res = await fetch(`${REVERSE}?${params}`, { headers: COMMON_HEADERS, signal })
  if (!res.ok) return null
  const data = await res.json()
  if (!data || data.error) return null
  return normalize(data)
}
