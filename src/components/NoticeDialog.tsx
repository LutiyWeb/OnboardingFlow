import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Notice } from '../data/newcomers'
import { noticeTime, sendNotice } from '../data/notice'
import { useToast } from '../toast'
import SidePanel from './SidePanel'

/** Повідомлення відповідальному за етап: готовий текст, який можна поправити. */
export default function NoticeDialog({ to, draft, last, today, onSend, onClose }: {
  to: string
  draft: string
  last?: Notice
  today: string
  /** Повертає, чи збереглося повідомлення. */
  onSend: (notice: Notice) => boolean
  onClose: () => void
}) {
  const field = useRef<HTMLTextAreaElement>(null)
  const sent = useRef<Notice | null>(null)
  // Поки вікно закривається, його вміст не змінюємо.
  const [shown] = useState({ draft, last })
  const [text, setText] = useState(draft)
  const [invalid, setInvalid] = useState(false)
  const toast = useToast()

  useEffect(() => { field.current?.focus() }, [])

  function submit(event: FormEvent, close: () => void) {
    event.preventDefault()
    if (sent.current) return
    if (!text.trim()) {
      setInvalid(true)
      field.current?.focus()
      return
    }
    sent.current = sendNotice(to, text)
    close()
  }

  // Повідомлення показуємо, коли вікна вже немає, інакше воно згасло б разом із ним.
  function finish() {
    onClose()
    if (sent.current && onSend(sent.current)) toast.show({ type: 'success', title: `Повідомлення надіслано: ${to}` })
  }

  return (
    <SidePanel variant="window" title={`Повідомити: ${to}`} dirty={text !== shown.draft} onClose={finish}>
      {({ close, requestClose }) => (
        <form className="notice-form" onSubmit={(event) => submit(event, close)} noValidate>
          {shown.last && (
            <div className="notice-form__last">
              <p>Сповіщено {noticeTime(shown.last, today)}</p>
              <p>{shown.last.text}</p>
            </div>
          )}
          <label className="field">Повідомлення
            <textarea ref={field} rows={7} maxLength={1000} required value={text}
              aria-invalid={invalid} aria-describedby={invalid ? 'notice-error' : undefined}
              onChange={(event) => { setText(event.target.value); setInvalid(false) }} />
            {invalid && <span className="field__error" id="notice-error" role="alert">Напишіть повідомлення</span>}
          </label>
          <div className="actions">
            <button type="submit" className="button button--primary">Надіслати</button>
            <button type="button" className="button button--soft" onClick={requestClose}>Скасувати</button>
          </div>
        </form>
      )}
    </SidePanel>
  )
}
