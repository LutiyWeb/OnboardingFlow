import { useState, useSyncExternalStore } from 'react'
import type { PointerEvent, ReactNode } from 'react'
import { defaultDropAnimationSideEffects, DndContext, DragOverlay, PointerSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core'
import type { CollisionDetection, DragEndEvent, DropAnimation } from '@dnd-kit/core'
import type { InboxCard, InboxDecision } from '../data/inbox'
import { useInbox } from '../data/useInbox'
import InboxTile from './InboxTile'

type ColumnId = 'new' | 'working' | 'done'
type Item = { card: InboxCard; decision?: InboxDecision }

/** Лише миша, і не з кнопок чи полів: вони працюють як завжди. */
class CardSensor extends PointerSensor {
  static activators = [{
    eventName: 'onPointerDown' as const,
    handler: ({ nativeEvent }: PointerEvent) => nativeEvent.pointerType === 'mouse' && nativeEvent.button === 0 &&
      !(nativeEvent.target as Element).closest('button, a, input, label, form'),
  }]
}

/**
 * Колонку вказує курсор. Якщо він у проміжку між колонками або вже над «Вирішено», а сама картка
 * ще здебільшого лівіше, вирішує середина картки: інакше взята за край картка потрапляла б не туди.
 * Коротка колонка приймає картку на всю висоту дошки.
 */
const targetColumn: CollisionDetection = ({ pointerCoordinates: point, collisionRect, droppableRects }) => {
  const rects = [...droppableRects].map(([id, rect]) => ({ id, rect }))
  const inside = point && rects.length > 0 &&
    point.x >= Math.min(...rects.map(({ rect }) => rect.left)) && point.x <= Math.max(...rects.map(({ rect }) => rect.right)) &&
    point.y >= Math.min(...rects.map(({ rect }) => rect.top)) && point.y <= Math.max(...rects.map(({ rect }) => rect.bottom))
  if (!inside) return []
  const columnAt = (x: number) => rects.find(({ rect }) => x >= rect.left && x <= rect.right)
  const middle = collisionRect.left + collisionRect.width / 2
  const pointed = columnAt(point.x)
  const column = pointed && !(pointed.id === 'done' && middle < pointed.rect.left) ? pointed : columnAt(middle)
  return column ? [{ id: column.id }] : []
}

const dropAnimation: DropAnimation = {
  duration: 220,
  easing: 'cubic-bezier(.2, 0, 0, 1)',
  sideEffects: defaultDropAnimationSideEffects({ className: { active: 'is-dragging' } }),
}

// Перетягування лише доповнює кнопки, тому для скринрідера зайвих підказок немає.
const silent = () => undefined
const accessibility = {
  announcements: { onDragStart: silent, onDragOver: silent, onDragEnd: silent, onDragCancel: silent },
  screenReaderInstructions: { draggable: '' },
  restoreFocus: false,
}

/** Колонки поруч і є миша. Ширина та сама, що в `.board`. */
const canDragQuery = matchMedia('(min-width: 901px) and (hover: hover) and (pointer: fine)')
const watchCanDrag = (update: () => void) => {
  canDragQuery.addEventListener('change', update)
  return () => canDragQuery.removeEventListener('change', update)
}

export default function InboxBoard({ cardId, onOpen, onOpenCard }: {
  cardId: string | null; onOpen: (newcomerId: string) => void; onOpenCard: (cardId: string) => void
}) {
  const { fresh, working, done, take, release } = useInbox()
  const canDrag = useSyncExternalStore(watchCanDrag, () => canDragQuery.matches)
  const sensors = useSensors(useSensor(CardSensor, { activationConstraint: { distance: 6 } }))
  const [draggedId, setDraggedId] = useState<string | null>(null)
  const [resolvingIds, setResolvingIds] = useState<string[]>([])

  const columns: { id: ColumnId; title: string; empty: string; items: Item[] }[] = [
    { id: 'new', title: 'Нові', empty: 'Нових питань немає', items: fresh.map((card) => ({ card })) },
    { id: 'working', title: 'В роботі', empty: 'Нічого не взято в роботу', items: working.map((decision) => ({ card: decision.card, decision })) },
    { id: 'done', title: 'Вирішено', empty: 'Ще нічого не вирішено', items: done.map((decision) => ({ card: decision.card, decision })) },
  ]
  const dragged = columns.flatMap(({ items }) => items).find(({ card }) => card.id === draggedId)

  const setResolving = (id: string, open: boolean) =>
    setResolvingIds((ids) => open ? [...ids.filter((value) => value !== id), id] : ids.filter((value) => value !== id))

  function drop({ active, over }: DragEndEvent) {
    setDraggedId(null)
    const from = columns.find(({ items }) => items.some(({ card }) => card.id === active.id))
    const card = from?.items.find((item) => item.card.id === active.id)?.card
    if (!from || !card || !over || over.id === from.id) return
    if (over.id === 'new') return release(card)
    if (from.id === 'new') take(card)
    // Без тексту рішення картка лишається в роботі, тому відкриваємо на ній форму.
    if (over.id === 'done') setResolving(card.id, true)
  }

  return (
    <DndContext sensors={sensors} collisionDetection={targetColumn} accessibility={accessibility}
      onDragStart={({ active }) => setDraggedId(String(active.id))} onDragEnd={drop} onDragCancel={() => setDraggedId(null)}>
      <div className="board">
        {columns.map(({ id, title, empty, items }) => (
          <Column key={id} id={id} title={title} count={items.length} isSource={items.some(({ card }) => card.id === draggedId)}>
            {items.length === 0 ? <p className="board__empty">{empty}</p> : (
              <ul>
                {items.map(({ card, decision }) => {
                  const resolving = resolvingIds.includes(card.id)
                  return (
                    <DraggableTile key={card.id} card={card} decision={decision} focused={card.id === cardId} onOpen={onOpen} onOpenCard={onOpenCard}
                      canDrag={canDrag && id !== 'done' && !resolving}
                      resolving={resolving} onResolvingChange={(open) => setResolving(card.id, open)} />
                  )
                })}
              </ul>
            )}
          </Column>
        ))}
      </div>
      <DragOverlay wrapperElement="ul"
        dropAnimation={matchMedia('(prefers-reduced-motion: reduce)').matches ? null : dropAnimation}>
        {dragged && <InboxTile card={dragged.card} decision={dragged.decision} lifted onOpen={onOpen} onOpenCard={onOpenCard} />}
      </DragOverlay>
    </DndContext>
  )
}

function Column({ id, title, count, isSource, children }: {
  id: ColumnId; title: string; count: number; isSource: boolean; children: ReactNode
}) {
  const { setNodeRef, isOver } = useDroppable({ id })
  return (
    <section className={'board__column' + (isOver && !isSource ? ' is-target' : '')} ref={setNodeRef} aria-label={title}>
      <h2>{title} <span>{count}</span></h2>
      {children}
    </section>
  )
}

function DraggableTile({ canDrag, ...tile }: Parameters<typeof InboxTile>[0] & { canDrag: boolean }) {
  const { setNodeRef, listeners, isDragging } = useDraggable({ id: tile.card.id, disabled: !canDrag })
  return <InboxTile {...tile} drag={{ ref: setNodeRef, enabled: canDrag, active: isDragging, listeners }} />
}
