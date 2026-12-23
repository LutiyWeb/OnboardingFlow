import { useEffect, useRef } from 'react'
import type { ToastType } from '../toast'
import Icon from './Icon'
import type { IconName } from './Icon'
import type { ToastItem } from './ToastProvider'

const visibleMs: Record<ToastType, number> = { success: 3000, info: 3000, error: 6000 }
const afterMoveMs = 3000
const afterLeaveMs = 500
const icons: Record<ToastType, IconName> = { success: 'check', error: 'alert', info: 'info' }

export default function Toast({ item, onDismiss, onRemove }: {
  item: ToastItem; onDismiss: (id: number) => void; onRemove: (id: number) => void
}) {
  const { id, type, title, text, action, leaving } = item
  const element = useRef<HTMLDivElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  /** До якого часу рух миші над повідомленням тримає його на екрані. */
  const heldUntil = useRef(0)

  // Стану «наведено» немає навмисно: курсор, що просто стоїть на місці появи, або пропущений pointerleave лишили б повідомлення назавжди.
  useEffect(() => {
    if (leaving) return
    const shownUntil = performance.now() + visibleMs[type]
    const timer = setInterval(() => {
      const reading = element.current?.querySelector(':focus-visible')
      if (!reading && performance.now() >= Math.max(shownUntil, heldUntil.current)) onDismiss(id)
    }, 100)
    return () => clearInterval(timer)
  }, [leaving, type, id, onDismiss])

  useEffect(() => {
    if (!leaving) return
    // Фокус із закритого повідомлення повертається туди, звідки прийшов.
    if (element.current?.contains(document.activeElement)) cameFrom.current?.focus()
    const animations = element.current?.getAnimations() ?? []
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => onRemove(id))
    // Анімація може не завершитися, наприклад у фоновій вкладці.
    const timer = setTimeout(() => onRemove(id), 600)
    return () => clearTimeout(timer)
  }, [leaving, id, onRemove])

  return (
    <div className={`toast toast--${type}` + (leaving ? ' is-leaving' : '')} ref={element}
      onPointerMove={({ pointerType, movementX, movementY }) => {
        if (pointerType === 'mouse' && (movementX || movementY)) heldUntil.current = performance.now() + afterMoveMs
      }}
      onPointerLeave={() => { heldUntil.current = Math.min(heldUntil.current, performance.now() + afterLeaveMs) }}
      onFocus={(event) => {
        if (event.relatedTarget instanceof HTMLElement && !event.currentTarget.contains(event.relatedTarget)) {
          cameFrom.current = event.relatedTarget
        }
      }}>
      <Icon name={icons[type]} />
      <div className="toast__content">
        <p className="toast__title">{title}</p>
        {text && <p className="toast__text">{text}</p>}
        {action && (
          <button type="button" className="toast__action text-link" onClick={() => { action.onClick(); onDismiss(id) }}>{action.label}</button>
        )}
      </div>
      <button type="button" className="icon-button" aria-label="Закрити повідомлення" onClick={() => onDismiss(id)}>
        <Icon name="close" size={16} />
      </button>
    </div>
  )
}
