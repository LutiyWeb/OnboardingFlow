import { createContext, useContext, useEffect } from 'react'
import type { RefObject } from 'react'

export type ToastType = 'success' | 'error' | 'info'

export type ToastOptions = {
  type: ToastType
  title: string
  text?: string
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
    return () => (previous?.isConnected ? previous : document.body).append(host)
  }, [dialog, host])
}
