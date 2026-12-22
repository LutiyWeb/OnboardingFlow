import { useId, useRef, useState } from 'react'
import { formatDate } from '../data/dates'

/**
 * Дата українською замість поля у форматі браузера. Календар відкриває сама кнопка,
 * тому підпис поруч нічого не активує.
 */
export default function DateButton({ value, min, max, labelId, className = '', errorId, onChange }: {
  value: string
  min?: string
  max?: string
  /** id підпису, який стоїть поруч. */
  labelId: string
  className?: string
  errorId?: string
  onChange: (value: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)
  const id = useId()
  // Запасний варіант: браузер без showPicker показує звичайне поле.
  const [typing, setTyping] = useState(false)

  function open() {
    try {
      input.current?.showPicker()
    } catch {
      setTyping(true)
      input.current?.focus()
    }
  }

  return (
    <span className={'date-button' + (typing ? ' is-typing' : '') + (className && ` ${className}`)}>
      <button type="button" id={id} aria-labelledby={`${labelId} ${id}`} aria-invalid={errorId ? true : undefined}
        aria-describedby={errorId} onClick={open}>{value ? formatDate(value) : 'Виберіть дату'}</button>
      <input type="date" ref={input} value={value} min={min} max={max} tabIndex={-1} aria-labelledby={labelId}
        onChange={(event) => onChange(event.target.value)} onBlur={() => setTyping(false)} />
    </span>
  )
}
