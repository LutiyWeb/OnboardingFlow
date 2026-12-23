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

const sideSpace = 408
const topSpace = 120

/**
 * Повідомлення не закриває кнопок і полів відкритої панелі: стоїть ліворуч від неї, а де місця немає, під її шапкою.
 * Якщо натиснута кнопка сама під шапкою, повідомлення йде вниз. Без панелі місце задає toast.scss.
 */
export function placeToasts(host: HTMLElement) {
  const panel = document.querySelector<HTMLElement>('dialog.panel[open]:not(.panel--window)')
  if (!panel) {
    // Після закриття панелі видиме повідомлення лишається, де було, і не стрибає.
    if (!host.querySelector('.toast')) delete host.dataset.place
    return
  }
  const headerHeight = panel.querySelector<HTMLElement>('.panel__header')?.offsetHeight ?? 0
  const pressed = panel.contains(document.activeElement) && document.activeElement?.closest('.panel__body button')
  if (innerWidth - panel.offsetWidth >= sideSpace) host.dataset.place = 'side'
  else host.dataset.place = pressed && pressed.getBoundingClientRect().top < headerHeight + topSpace ? 'bottom' : 'top'
  host.style.setProperty('--panel-size', `${panel.offsetWidth}px`)
  host.style.setProperty('--panel-header', `${headerHeight}px`)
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
    dialog.current?.append(host)
    placeToasts(host)
    return () => {
      (previous?.isConnected ? previous : document.body).append(host)
      // Перенесення в DOM запускає появу спочатку, а повідомлення вже на екрані.
      host.getAnimations({ subtree: true }).forEach((animation) => animation.finish())
    }
  }, [dialog, host])
}
