import { useState } from 'react'
import type { FormEvent } from 'react'
import type { Feedback } from '../data/newcomers'

export default function FeedbackForm({ initial, submitLabel, note, onSubmit, onCancel }: {
  initial: Feedback
  submitLabel: string
  note?: string
  onSubmit: (feedback: Feedback) => void
  onCancel: () => void
}) {
  const [clear, setClear] = useState(initial.clear)
  const [unclear, setUnclear] = useState(initial.unclear)

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    onSubmit({ clear, unclear })
  }

  return (
    <form className="feedback-form" onSubmit={submit}>
      {note && <p>{note}</p>}
      <p>Кілька слів від новачка. Це не іспит, поля можна лишити порожніми й заповнити пізніше.</p>
      <label className="field">Що стало зрозуміло?
        <textarea rows={2} maxLength={1000} value={clear} autoFocus onChange={(event) => setClear(event.target.value)} />
      </label>
      <label className="field">Що лишилося незрозумілим?
        <textarea rows={2} maxLength={1000} value={unclear} onChange={(event) => setUnclear(event.target.value)} />
      </label>
      <div className="actions">
        <button type="submit" className="button button--primary">{submitLabel}</button>
        <button type="button" className="button button--outline" onClick={onCancel}>Скасувати</button>
      </div>
    </form>
  )
}
