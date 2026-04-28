import { useState, lazy, Suspense } from 'react'
import { DragDropContext } from '@hello-pangea/dnd'
import Column from './Column'
import CardModal from './CardModal'
import LocationPrompt from './LocationPrompt'
import { useBoard } from '../hooks/useBoard'

const AptMap = lazy(() => import('./AptMap'))

export default function Board({ user, onSignOut }) {
  const { state, addCard, updateCard, deleteCard, moveCard, setMapLocation, setMapView } = useBoard()
  const [showAdd, setShowAdd] = useState(false)
  const [editCard, setEditCard] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [mapClickLatLng, setMapClickLatLng] = useState(null)

  const needsLocation = !state.mapCenter

  function handleLocationConfirm({ lat, lng, label }) {
    setMapLocation([lat, lng], 13, label)
  }

  function handleMapClick(latlng) {
    setMapClickLatLng(latlng)
    setShowAdd(true)
  }

  function handleAddSave(card) {
    addCard({ ...card, lat: mapClickLatLng?.lat ?? card.lat, lng: mapClickLatLng?.lng ?? card.lng })
    setMapClickLatLng(null)
  }

  function handleAddClose() {
    setShowAdd(false)
    setMapClickLatLng(null)
  }

  function columnOf(cardId) {
    for (const [colId, col] of Object.entries(state.columns)) {
      if (col.cardIds.includes(cardId)) return colId
    }
    return 'interested'
  }

  function onDragEnd(result) {
    const { destination, source, draggableId } = result
    if (!destination) return
    if (destination.droppableId === source.droppableId && destination.index === source.index) return
    moveCard(draggableId, source.droppableId, destination.droppableId, source.index, destination.index)
  }

  const allCards = Object.values(state.cards)

  return (
    <div className="relative w-full h-screen overflow-hidden">
      {/* Map background */}
      {state.mapCenter && (
        <Suspense fallback={null}>
          <AptMap
            center={state.mapCenter}
            zoom={state.mapZoom ?? 13}
            cards={allCards}
            columnOf={columnOf}
            onMapClick={handleMapClick}
            onCardClick={card => setEditCard(card)}
            onViewChange={(center, zoom) => setMapView(center, zoom)}
          />
        </Suspense>
      )}

      {/* Header */}
      <header className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between px-4 py-3 bg-white/80 backdrop-blur-md border-b border-white/50 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="text-xl">🏠</span>
          <h1 className="text-base font-bold text-slate-800">Apt Board</h1>
          {state.searchLocation && (
            <span className="text-xs text-slate-500 hidden sm:block truncate max-w-48">— {state.searchLocation.split(',').slice(0, 2).join(',')}</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setMapLocation(null, 13, null)}
            className="text-xs text-slate-500 hover:text-slate-700 px-2 py-1 rounded-lg hover:bg-white/60 transition-colors"
            title="Change search location"
          >
            📍 Change location
          </button>
          <button
            onClick={() => setShowAdd(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
          >
            <span className="text-base leading-none">+</span> Add
          </button>
          <button
            onClick={() => setSidebarOpen(o => !o)}
            className="bg-white/80 hover:bg-white text-slate-600 text-sm font-medium px-3 py-1.5 rounded-xl border border-slate-200/60 transition-colors"
          >
            {sidebarOpen ? '▶ Hide board' : '◀ Show board'}
          </button>
          {user && (
            <div className="flex items-center gap-2 pl-2 ml-1 border-l border-slate-200/60">
              <span className="text-xs text-slate-600 hidden sm:block" title={user.username}>
                👤 {user.username}
              </span>
              <button
                onClick={onSignOut}
                className="text-xs text-slate-500 hover:text-slate-700 px-2 py-1 rounded-lg hover:bg-white/60 transition-colors"
                title="Sign out"
              >
                Sign out
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Sidebar board */}
      <aside
        className={`absolute top-[53px] right-0 bottom-0 z-10 flex flex-col transition-all duration-300 ${sidebarOpen ? 'w-[320px]' : 'w-0 overflow-hidden'}`}
      >
        <div className="flex-1 overflow-y-auto overflow-x-hidden bg-white/30 backdrop-blur-md border-l border-white/40 shadow-xl p-3">
          <DragDropContext onDragEnd={onDragEnd}>
            <div className="flex flex-col gap-4">
              {state.columnOrder.map(colId => {
                const column = state.columns[colId]
                const cards = column.cardIds.map(id => state.cards[id]).filter(Boolean)
                return (
                  <Column
                    key={colId}
                    column={column}
                    cards={cards}
                    onUpdate={updateCard}
                    onDelete={deleteCard}
                    onCardClick={card => setEditCard(card)}
                  />
                )
              })}
            </div>
          </DragDropContext>
        </div>
      </aside>

      {/* Map hint */}
      {state.mapCenter && (
        <div className="absolute bottom-4 left-4 z-10 bg-white/70 backdrop-blur-sm text-xs text-slate-500 px-3 py-1.5 rounded-full shadow pointer-events-none">
          Click map to pin a new apartment
        </div>
      )}

      {/* Legend */}
      {state.mapCenter && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex gap-3 bg-white/70 backdrop-blur-sm px-3 py-1.5 rounded-full shadow text-xs text-slate-600">
          {[['#3b82f6','Interested'],['#eab308','Toured'],['#22c55e','Applied'],['#f87171','Pass']].map(([color, label]) => (
            <span key={label} className="flex items-center gap-1">
              <span style={{ background: color }} className="inline-block w-2.5 h-2.5 rounded-full" />
              {label}
            </span>
          ))}
        </div>
      )}

      {/* Modals */}
      {needsLocation && <LocationPrompt onConfirm={handleLocationConfirm} />}

      {showAdd && (
        <CardModal
          prefillLatLng={mapClickLatLng}
          onSave={handleAddSave}
          onClose={handleAddClose}
        />
      )}

      {editCard && (
        <CardModal
          card={editCard}
          onSave={updates => { updateCard(editCard.id, updates); setEditCard(null) }}
          onClose={() => setEditCard(null)}
          onDelete={() => { deleteCard(editCard.id); setEditCard(null) }}
        />
      )}
    </div>
  )
}
