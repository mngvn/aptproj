import { useEffect, useRef, useState } from 'react'
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const COLUMN_COLORS = {
  interested: '#3b82f6',
  toured: '#eab308',
  applied: '#22c55e',
  pass: '#f87171',
}

function makeIcon(color) {
  return L.divIcon({
    className: '',
    html: `<div style="width:28px;height:28px;border-radius:50% 50% 50% 0;background:${color};border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);transform:rotate(-45deg)"></div>`,
    iconSize: [28, 28],
    iconAnchor: [14, 28],
    popupAnchor: [0, -30],
  })
}

function MapClickHandler({ onMapClick }) {
  useMapEvents({
    click(e) { onMapClick(e.latlng) },
  })
  return null
}

function MapSync({ center, zoom }) {
  const map = useMap()
  const prevCenter = useRef(null)
  useEffect(() => {
    const key = `${center[0]},${center[1]},${zoom}`
    if (prevCenter.current === key) return
    prevCenter.current = key
    map.setView(center, zoom, { animate: true })
  }, [center, zoom, map])
  return null
}

export default function AptMap({ center, zoom, cards, columnOf, onMapClick, onCardClick, onViewChange }) {
  const pinnedCards = cards.filter(c => c.lat && c.lng)

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ position: 'fixed', inset: 0, zIndex: 0 }}
      zoomControl={false}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <MapSync center={center} zoom={zoom} />
      <MapClickHandler onMapClick={onMapClick} />
      <ViewChangeTracker onViewChange={onViewChange} />

      {pinnedCards.map(card => {
        const colId = columnOf(card.id)
        const color = COLUMN_COLORS[colId] ?? '#64748b'
        return (
          <Marker
            key={card.id}
            position={[card.lat, card.lng]}
            icon={makeIcon(color)}
            eventHandlers={{ click: () => onCardClick(card) }}
          >
            <Popup>
              <div className="text-sm font-semibold">{card.title}</div>
              {card.rent && <div className="text-emerald-600 font-medium">${Number(card.rent).toLocaleString()}/mo</div>}
              {card.address && <div className="text-slate-400 text-xs">{card.address}</div>}
              <button
                onClick={() => onCardClick(card)}
                className="mt-1 text-blue-600 text-xs underline"
              >
                View details
              </button>
            </Popup>
          </Marker>
        )
      })}
    </MapContainer>
  )
}

function ViewChangeTracker({ onViewChange }) {
  useMapEvents({
    moveend(e) {
      const c = e.target.getCenter()
      onViewChange([c.lat, c.lng], e.target.getZoom())
    },
  })
  return null
}
