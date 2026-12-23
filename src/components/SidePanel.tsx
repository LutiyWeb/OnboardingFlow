import { useEffect, useId, useRef, useState } from 'react'
import type { KeyboardEvent, MouseEvent, ReactNode } from 'react'
import { useToastsInside } from '../toast'
import Icon from './Icon'

export type SidePanelControls = {
  closing: boolean
  /** Закриває одразу, наприклад після збереження. */
  close: () => void
  /** Закриває так само, як хрестик, фон і Esc: незбережене спершу перепитує. */
  requestClose: () => void
}

/** Єдина бічна панель застосунку: фон, хрестик і Esc закривають її однаково, з однією анімацією. */
export default function SidePanel({ title, subtitle, action, variant = 'side', dirty = false, onClose, children }: {
  title: string
  subtitle?: ReactNode
  /** Дія в шапці, ліворуч від хрестика. */
  action?: ReactNode
  /** wide — ширша панель на великих екранах, window — невелике вікно по центру, зокрема поверх панелі. */
  variant?: 'side' | 'wide' | 'window'
  dirty?: boolean
  onClose: () => void
  children: ReactNode | ((controls: SidePanelControls) => ReactNode)
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const question = useRef<HTMLDivElement>(null)
  const pressedBackdrop = useRef(false)
  const returnFocus = useRef<HTMLElement | null>(null)
  /** Елемент, з якого панель відкрили мишею: після закриття кільце фокуса на ньому зайве. */
  const clickedOpener = useRef<HTMLElement | null>(null)
  const [closing, setClosing] = useState(false)
  const [asking, setAsking] = useState(false)
  const titleId = useId()

  // Модальний dialog сам тримає фокус і повертає його туди, звідки панель відкрили.
  useEffect(() => {
    if (!dialog.current?.open) {
      const opener = document.activeElement as HTMLElement | null
      clickedOpener.current = opener?.matches(':focus-visible') ? null : opener
      dialog.current?.showModal()
    }
    // Інакше після кліку мишею браузер обвів би хрестик кільцем фокуса.
    dialog.current?.focus()
  }, [])
  useToastsInside(dialog)

  // Панель спершу виїжджає, а потім закривається й повертає фокус.
  useEffect(() => {
    const panel = dialog.current
    if (!closing || !panel) return
    void Promise.allSettled(panel.getAnimations().map((animation) => animation.finished)).then(() => {
      // Поле у фокусі передало б кільце кнопці, з якої панель відкрили. Після кліку по фону воно зайве.
      if (pressedBackdrop.current) (document.activeElement as HTMLElement | null)?.blur()
      panel.close()
      if (clickedOpener.current && clickedOpener.current === document.activeElement) {
        clickedOpener.current.blur()
        clickedOpener.current.focus({ preventScroll: true, focusVisible: false })
      }
    })
  }, [closing])

  // Фокус на самому запитанні, а не на кнопці: після кліку мишею кільце зайве.
  useEffect(() => { if (asking) question.current?.focus() }, [asking])

  const close = () => setClosing(true)

  function requestClose() {
    if (!dirty) return close()
    if (asking) return
    returnFocus.current = document.activeElement as HTMLElement | null
    setAsking(true)
  }

  function keepEditing() {
    setAsking(false)
    returnFocus.current?.focus()
  }

  const dismiss = () => asking ? keepEditing() : requestClose()

  // Chrome не завжди надсилає cancel на повторний Esc, тому клавішу обробляємо самі.
  function handleKey(event: KeyboardEvent) {
    if (event.key !== 'Escape' || event.defaultPrevented || event.nativeEvent.isComposing) return
    event.preventDefault()
    pressedBackdrop.current = false
    dismiss()
  }

  function isBackdrop({ target, currentTarget, clientX, clientY }: MouseEvent<HTMLDialogElement>) {
    const { left, right, top, bottom } = currentTarget.getBoundingClientRect()
    return target === currentTarget && (clientX < left || clientX > right || clientY < top || clientY > bottom)
  }

  // Рахуємо лише клік, що почався й закінчився на фоні: виділення тексту мишею може закінчитися за межами панелі.
  function handleMouseDown(event: MouseEvent<HTMLDialogElement>) {
    pressedBackdrop.current = isBackdrop(event)
    // Фокус лишається в полі, щоб повернутися до нього після запитання.
    if (pressedBackdrop.current) event.preventDefault()
  }

  return (
    <dialog tabIndex={-1} className={'panel' + (variant === 'side' ? '' : ` panel--${variant}`) + (closing ? ' is-closing' : '')} ref={dialog} aria-labelledby={titleId}
      // У React close спливає: закриття вікна всередині не закриває панель.
      onClose={(event) => { if (event.target === event.currentTarget) onClose() }}
      onCancel={(event) => {
        // cancel спливає і з полів усередині, вони закривають свої підказки самі.
        if (event.target !== event.currentTarget) return
        event.preventDefault()
        dismiss()
      }}
      onKeyDown={handleKey} onMouseDown={handleMouseDown}
      onClick={(event) => { if (pressedBackdrop.current && isBackdrop(event)) requestClose() }}>
      <div className="panel__inner">
        <header className="panel__header">
          <div className="panel__heading">
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          {action}
          <button type="button" className="icon-button" aria-label="Закрити" title="Закрити" onClick={requestClose}>
            <Icon name="close" size={16} />
          </button>
          {asking && (
            <div className="panel__question" ref={question} tabIndex={-1} role="alertdialog" aria-labelledby={`${titleId}-question`}>
              <p id={`${titleId}-question`}>Закрити без збереження?</p>
              <button type="button" className="button button--soft" onClick={close}>Закрити</button>
              <button type="button" className="button button--soft" onClick={keepEditing}>Продовжити</button>
            </div>
          )}
        </header>
        <div className="panel__body">
          {typeof children === 'function' ? children({ closing, close, requestClose }) : children}
        </div>
      </div>
    </dialog>
  )
}
