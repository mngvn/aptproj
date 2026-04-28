import { Droppable } from '@hello-pangea/dnd'
import ApartmentCard from './ApartmentCard'

export default function Column({ column, cards, onUpdate, onDelete, onCardClick }) {
  return (
    <div className="flex flex-col flex-shrink-0">
      <div className="flex items-center gap-2 mb-2">
        <div className={`w-2.5 h-2.5 rounded-full ${column.color}`} />
        <h2 className="font-semibold text-slate-700 text-xs uppercase tracking-wide">{column.title}</h2>
        <span className="ml-auto text-xs text-slate-500 bg-white/60 rounded-full px-2 py-0.5">
          {cards.length}
        </span>
      </div>

      <Droppable droppableId={column.id}>
        {(provided, snapshot) => (
          <div
            ref={provided.innerRef}
            {...provided.droppableProps}
            className={`flex flex-col gap-2 min-h-16 rounded-xl p-2 transition-colors ${snapshot.isDraggingOver ? 'bg-blue-100/60 ring-2 ring-blue-300' : 'bg-white/20'}`}
          >
            {cards.map((card, index) => (
              <ApartmentCard
                key={card.id}
                card={card}
                index={index}
                onUpdate={onUpdate}
                onDelete={onDelete}
                onCardClick={onCardClick}
              />
            ))}
            {provided.placeholder}
          </div>
        )}
      </Droppable>
    </div>
  )
}
