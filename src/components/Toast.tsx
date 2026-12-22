import { useEffect, useRef, useState } from 'react'
import type { ToastType } from '../toast'
import Icon from './Icon'
import type { IconName } from './Icon'
import type { ToastItem } from './ToastProvider'

const visibleMs = 4000
const icons: Record<ToastType, IconName> = { success: 'check', error: 'alert', info: 'info' }

export default function Toast({ item, onDismiss, onRemove }: {
  item: ToastItem; onDismiss: (id: number) => void; onRemove: (id: number) => void
}) {
  const { id, type, title, text, action, leaving } = item
  const element = useRef<HTMLDivElement>(null)
  const cameFrom = useRef<HTMLElement | null>(null)
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  const waiting = type !== 'error' && !hovered && !focused && !leaving

  useEffect(() => {
    if (!waiting) return
    const timer = setTimeout(() => onDismiss(id), visibleMs)
    return () => clearTimeout(timer)
  }, [waiting, id, onDismiss])

  useEffect(() => {
    if (!leaving) return
    // Фокус із закритого повідомлення повертається туди, звідки прийшов.
    if (element.current?.contains(document.activeElement)) cameFrom.current?.focus()
    const animations = element.current?.getAnimations() ?? []
    void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => onRemove(id))
  }, [leaving, id, onRemove])

  return (
    <div className={`toast toast--${type}` + (leaving ? ' is-leaving' : '')} ref={element}
      onPointerEnter={() => setHovered(true)} onPointerLeave={() => setHovered(false)}
      onFocus={(event) => {
        setFocused(true)
        if (event.relatedTarget instanceof HTMLElement && !event.currentTarget.contains(event.relatedTarget)) {
          cameFrom.current = event.relatedTarget
        }
      }}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false) }}>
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
