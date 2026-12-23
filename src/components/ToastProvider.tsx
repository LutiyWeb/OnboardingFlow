import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { liftToasts, placeOnPhone, ToastContext } from '../toast'
import type { ToastOptions } from '../toast'
import Toast from './Toast'

const maxToasts = 3

export type ToastItem = ToastOptions & { id: number; leaving: boolean }

const isSame = (a: ToastOptions, b: ToastOptions) =>
  a.key !== undefined || b.key !== undefined ? a.key === b.key : a.type === b.type && a.title === b.title && a.text === b.text

/** Зайве місце звільняє найстаріше, але не помилка: вона важливіша за підтвердження. */
function limit(list: ToastItem[]) {
  let extra = list.length - maxToasts
  return list.filter((item) => item.type === 'error' || extra-- <= 0)
}

function createHost() {
  const host = document.createElement('div')
  host.className = 'toasts'
  return host
}

export default function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([])
  const [host] = useState(createHost)
  const lastId = useRef(0)

  useEffect(() => {
    document.body.append(host)
    const onResize = () => { placeOnPhone(host); liftToasts(host) }
    const onScroll = () => liftToasts(host)
    window.addEventListener('resize', onResize)
    // Панель прокручується сама, її scroll не спливає.
    window.addEventListener('scroll', onScroll, { capture: true, passive: true })
    return () => {
      window.removeEventListener('resize', onResize)
      window.removeEventListener('scroll', onScroll, { capture: true })
      host.remove()
    }
  }, [host])

  const shownCount = useRef(0)
  useLayoutEffect(() => {
    liftToasts(host, shownCount.current > 0)
    shownCount.current = items.length
  }, [items, host])

  const show = useCallback((toast: ToastOptions) => {
    const id = ++lastId.current
    placeOnPhone(host)
    setItems((list) => limit([...list.filter((item) => !isSame(item, toast)), { ...toast, id, leaving: false }]))
    return id
  }, [host])
  const dismiss = useCallback((id: number) =>
    setItems((list) => list.map((item) => item.id === id ? { ...item, leaving: true } : item)), [])
  const remove = useCallback((id: number) => setItems((list) => list.filter((item) => item.id !== id)), [])
  const context = useMemo(() => ({ api: { show, dismiss }, host }), [show, dismiss, host])

  const render = (list: ToastItem[]) => list.map((item) => <Toast key={item.id} item={item} onDismiss={dismiss} onRemove={remove} />)

  // Обидві області є в документі завжди, інакше скринрідер може пропустити перше повідомлення.
  return (
    <ToastContext value={context}>
      {children}
      {createPortal(
        <>
          <div role="alert" aria-atomic="false">{render(items.filter((item) => item.type === 'error'))}</div>
          <div role="status" aria-atomic="false">{render(items.filter((item) => item.type !== 'error'))}</div>
        </>, host)}
    </ToastContext>
  )
}
