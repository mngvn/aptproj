import { useState } from 'react'
import { geocode } from '../utils/geocode'

export default function LocationPrompt({ onConfirm }) {
  const [query, setQuery] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!query.trim()) return
    setLoading(true)
    setError('')
    const result = await geocode(query)
    setLoading(false)
    if (!result) {
      setError("Couldn't find that location. Try a city name or zip code.")
      return
    }
    onConfirm(result)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/80 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-8">
        <div className="text-center mb-6">
          <div className="text-5xl mb-3">🗺️</div>
          <h1 className="text-2xl font-bold text-slate-800">Where are you searching?</h1>
          <p className="text-slate-500 text-sm mt-1">Enter a city, neighborhood, or zip code</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <input
            autoFocus
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="e.g. Chicago, IL"
            className="input text-base py-3"
          />
          {error && <p className="text-red-500 text-sm">{error}</p>}
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold py-3 rounded-xl transition-colors"
          >
            {loading ? 'Locating…' : 'Show Map'}
          </button>
        </form>
      </div>
    </div>
  )
}
