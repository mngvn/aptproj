import { useEffect, useRef } from 'react'
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const PIN_ICON = L.divIcon({
  className: '',
  html: `<div style="width:22px;height:22px;border-radius:50% 50% 50% 0;background:#3b82f6;border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.35);transform:rotate(-45deg)"></div>`,
  iconSize: [22, 22],
  iconAnchor: [11, 22],
})

function ClickHandler({ onPick }) {
  useMapEvents({
    click(e) { onPick(e.latlng) },
  })
  return null
}

function FlyTo({ target }) {
  const map = useMap()
  const last = useRef(null)
  useEffect(() => {
    if (!target) return
    const key = `${target.lat},${target.lng},${target.zoom ?? ''}`
    if (last.current === key) return
    last.current = key
    map.flyTo([target.lat, target.lng], target.zoom ?? 10, { duration: 0.8 })
  }, [target, map])
  return null
}

export default function WorldPicker({ pin, flyTarget, onPick }) {
  return (
    <div className="rounded-xl overflow-hidden border border-slate-200 h-72 relative">
      <MapContainer
        center={[20, 0]}
        zoom={2}
        worldCopyJump
        scrollWheelZoom
        style={{ width: '100%', height: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={onPick} />
        <FlyTo target={flyTarget} />
        {pin && <Marker position={[pin.lat, pin.lng]} icon={PIN_ICON} />}
      </MapContainer>
      <div className="absolute bottom-1 left-1 z-[1000] text-[10px] bg-white/80 px-1.5 py-0.5 rounded pointer-events-none">
        Scroll to zoom · Click to pin
      </div>
    </div>
  )
}
