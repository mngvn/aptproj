import { Draggable } from '@hello-pangea/dnd'
import StarRating from './StarRating'

export default function ApartmentCard({ card, index, onUpdate, onDelete, onCardClick }) {
  return (
    <Draggable draggableId={card.id} index={index}>
      {(provided, snapshot) => (
        <div
          ref={provided.innerRef}
          {...provided.draggableProps}
          {...provided.dragHandleProps}
          className={`bg-white/85 backdrop-blur-sm rounded-xl shadow-sm border border-white/60 p-3 cursor-pointer select-none transition-shadow ${snapshot.isDragging ? 'shadow-xl rotate-1' : 'hover:shadow-md hover:bg-white/95'}`}
          onClick={() => onCardClick?.(card)}
        >
          {card.photos?.length > 0 && (
            <img
              src={card.photos[0]}
              alt=""
              className="w-full h-24 object-cover rounded-lg mb-2"
            />
          )}

          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-slate-800 text-sm leading-snug flex-1">{card.title}</h3>
            <div className="flex items-center gap-1 flex-shrink-0">
              {card.lat && <span className="text-xs" title="Pinned on map">📍</span>}
              {card.url && (
                <a
                  href={card.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={e => e.stopPropagation()}
                  className="text-blue-500 hover:text-blue-700"
                  title="Open listing"
                >
                  <LinkIcon />
                </a>
              )}
            </div>
          </div>

          {card.address && (
            <p className="text-xs text-slate-400 mt-0.5 truncate">{card.address}</p>
          )}

          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {card.rent && (
              <span className="text-sm font-semibold text-emerald-600">${Number(card.rent).toLocaleString()}/mo</span>
            )}
            {card.beds && <Pill>{card.beds} bd</Pill>}
            {card.baths && <Pill>{card.baths} ba</Pill>}
          </div>

          {card.score > 0 && (
            <div className="mt-2">
              <StarRating value={card.score} readonly />
            </div>
          )}

          {card.notes && (
            <p className="text-xs text-slate-500 mt-2 line-clamp-2">{card.notes}</p>
          )}
        </div>
      )}
    </Draggable>
  )
}

function Pill({ children }) {
  return (
    <span className="text-xs bg-slate-100 text-slate-500 rounded-full px-2 py-0.5">{children}</span>
  )
}

function LinkIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
      <polyline points="15 3 21 3 21 9"/>
      <line x1="10" y1="14" x2="21" y2="3"/>
    </svg>
  )
}
