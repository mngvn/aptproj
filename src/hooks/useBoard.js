import { useState, useEffect } from 'react'

const STORAGE_KEY = 'apt-board'

const DEFAULT_COLUMNS = {
  interested: { id: 'interested', title: 'Interested', color: 'bg-blue-500', cardIds: [] },
  toured:     { id: 'toured',     title: 'Toured',     color: 'bg-yellow-500', cardIds: [] },
  applied:    { id: 'applied',    title: 'Applied',    color: 'bg-green-500', cardIds: [] },
  pass:       { id: 'pass',       title: 'Pass',       color: 'bg-red-400', cardIds: [] },
}

const COLUMN_ORDER = ['interested', 'toured', 'applied', 'pass']

function load() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    return JSON.parse(raw)
  } catch {
    return null
  }
}

function save(state) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function useBoard() {
  const [state, setState] = useState(() => {
    const saved = load()
    if (saved) return saved
    return {
      columns: DEFAULT_COLUMNS,
      columnOrder: COLUMN_ORDER,
      cards: {},
      mapCenter: null,
      mapZoom: 13,
      searchLocation: null,
      searchCity: null,
      searchState: null,
    }
  })

  useEffect(() => { save(state) }, [state])

  function setMapLocation(center, zoom, label, city = null, state = null) {
    setState(prev => ({
      ...prev,
      mapCenter: center,
      mapZoom: zoom ?? prev.mapZoom,
      searchLocation: center ? (label ?? prev.searchLocation) : null,
      searchCity: center ? (city ?? prev.searchCity) : null,
      searchState: center ? (state ?? prev.searchState) : null,
    }))
  }

  function setMapView(center, zoom) {
    setState(prev => ({ ...prev, mapCenter: center, mapZoom: zoom }))
  }

  function addCard(card) {
    const id = crypto.randomUUID()
    const newCard = { ...card, id, createdAt: Date.now() }
    setState(prev => ({
      ...prev,
      cards: { ...prev.cards, [id]: newCard },
      columns: {
        ...prev.columns,
        interested: {
          ...prev.columns.interested,
          cardIds: [id, ...prev.columns.interested.cardIds],
        },
      },
    }))
  }

  function updateCard(id, updates) {
    setState(prev => ({
      ...prev,
      cards: { ...prev.cards, [id]: { ...prev.cards[id], ...updates } },
    }))
  }

  function deleteCard(id) {
    setState(prev => {
      const cards = { ...prev.cards }
      delete cards[id]
      const columns = {}
      for (const [colId, col] of Object.entries(prev.columns)) {
        columns[colId] = { ...col, cardIds: col.cardIds.filter(cid => cid !== id) }
      }
      return { ...prev, cards, columns }
    })
  }

  function moveCard(cardId, sourceColId, destColId, sourceIndex, destIndex) {
    setState(prev => {
      const source = { ...prev.columns[sourceColId], cardIds: [...prev.columns[sourceColId].cardIds] }
      const dest = sourceColId === destColId ? source : { ...prev.columns[destColId], cardIds: [...prev.columns[destColId].cardIds] }
      source.cardIds.splice(sourceIndex, 1)
      dest.cardIds.splice(destIndex, 0, cardId)
      return {
        ...prev,
        columns: {
          ...prev.columns,
          [sourceColId]: source,
          [destColId]: dest,
        },
      }
    })
  }

  return { state, addCard, updateCard, deleteCard, moveCard, setMapLocation, setMapView }
}
