import { createContext, useContext, useEffect } from 'react'
import type { RefObject } from 'react'

export type ToastType = 'success' | 'error' | 'info'

export type ToastOptions = {
  type: ToastType
  title: string
  text?: string
  /** Нове повідомлення з тим самим ключем замінює попереднє, навіть якщо текст інший. */
  key?: string
  action?: { label: string; onClick: () => void }
}

export type ToastApi = {
  /** Показує повідомлення й повертає його id. Таке саме повідомлення замінює попереднє. */
  show: (toast: ToastOptions) => number
  dismiss: (id: number) => void
}

export const ToastContext = createContext<{ api: ToastApi; host: HTMLElement } | null>(null)

function useToastContext() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('ToastProvider is missing')
  return context
}

export const useToast = () => useToastContext().api

const topSpace = 120
const corner = 24
const rowGap = 10
const isPhone = () => innerWidth <= 760

/** На телефоні біля відкритої панелі: під її шапкою, а якщо натиснута кнопка сама там, унизу. */
export function placeOnPhone(host: HTMLElement) {
  const panel = document.querySelector<HTMLElement>('dialog.panel[open]:not(.panel--window)')
  if (!panel) {
    // Після закриття панелі видиме повідомлення лишається, де було, і не стрибає.
    if (!host.querySelector('.toast')) delete host.dataset.place
    return
  }
  const headerHeight = panel.querySelector<HTMLElement>('.panel__header')?.offsetHeight ?? 0
  const pressed = panel.contains(document.activeElement) && document.activeElement?.closest('.panel__body button')
  host.dataset.place = pressed && pressed.getBoundingClientRect().top < headerHeight + topSpace ? 'bottom' : 'top'
  host.style.setProperty('--panel-header', `${headerHeight}px`)
}

/** На ширших екранах повідомлення в правому нижньому куті. Ряд кнопок панелі під ним не ховається: повідомлення стає над рядом. */
export function liftToasts(host: HTMLElement, animate = true) {
  if (isPhone()) return host.style.removeProperty('bottom')
  const panel = [...document.querySelectorAll<HTMLElement>('dialog.panel[open]:not(.is-closing)')].at(-1)
  // Після закриття панелі видиме повідомлення не рухаємо, а нове стає в кут.
  if (!panel && animate) return
  const { left, right, height } = host.getBoundingClientRect()
  let bottom = corner
  const rows = [...(panel?.querySelectorAll('.actions') ?? [])].filter((row) => !row.closest('[inert]'))
    .map((row) => row.getBoundingClientRect()).filter((row) => row.height > 0 && row.left < right && row.right > left)
    .sort((a, b) => b.bottom - a.bottom)
  for (const row of rows) {
    const lifted = innerHeight - row.top + rowGap
    const covered = row.top < innerHeight - bottom && row.bottom > innerHeight - bottom - height
    if (covered && lifted + height <= innerHeight) bottom = lifted
  }
  host.style.transition = animate ? '' : 'none'
  host.style.bottom = `${bottom}px`
  if (!animate) {
    // Перше повідомлення одразу з'являється на своєму місці, а не їде від кута.
    host.getBoundingClientRect()
    host.style.transition = ''
  }
}

/**
 * Модальний dialog перекриває сторінку й робить усе поза собою недоступним.
 * Доки він відкритий, повідомлення живуть усередині нього.
 */
export function useToastsInside(dialog: RefObject<HTMLDialogElement | null>) {
  const { host } = useToastContext()
  useEffect(() => {
    // Вікно може бути відкрите поверх панелі, тоді після нього повідомлення повертаються до неї.
    const previous = host.parentElement
    const move = (parent: HTMLElement) => {
      parent.append(host)
      // Перенесення в DOM запускає появу спочатку, а повідомлення вже на екрані.
      host.getAnimations({ subtree: true }).forEach((animation) => animation.finish())
    }
    if (dialog.current) move(dialog.current)
    placeOnPhone(host)
    liftToasts(host)
    // Етапи й форми розкриваються плавно, і ряд кнопок їде разом із ними.
    const observer = new ResizeObserver(() => liftToasts(host))
    const body = dialog.current?.querySelector('.panel__body')
    if (body) observer.observe(body)
    return () => {
      observer.disconnect()
      move(previous?.isConnected ? previous : document.body)
    }
  }, [dialog, host])
}
