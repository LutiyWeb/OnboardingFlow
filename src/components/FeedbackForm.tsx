import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import type { Feedback, TestResult } from '../data/newcomers'

/** Поля тесту показуємо, лише коли етап завершують. */
export default function FeedbackForm({ initial, initialTest, testTotal, submitLabel, note, onDirtyChange, onSubmit, onCancel }: {
  initial: Feedback
  initialTest?: TestResult | null
  testTotal?: number
  submitLabel: string
  note?: string
  /** Чи є у формі незбережене. */
  onDirtyChange: (dirty: boolean) => void
  onSubmit: (feedback: Feedback, test: TestResult | null) => void
  onCancel: () => void
}) {
  const [clear, setClear] = useState(initial.clear)
  const [unclear, setUnclear] = useState(initial.unclear)
  const [correct, setCorrect] = useState(initialTest ? String(initialTest.correct) : '')
  const [mistakes, setMistakes] = useState(initialTest?.mistakes ?? '')
  const [invalid, setInvalid] = useState(false)
  const correctField = useRef<HTMLInputElement>(null)
  const errorId = useId()

  const dirty = clear !== initial.clear || unclear !== initial.unclear ||
    (testTotal !== undefined && (correct !== (initialTest ? String(initialTest.correct) : '') || mistakes !== (initialTest?.mistakes ?? '')))
  useEffect(() => {
    onDirtyChange(dirty)
    return () => onDirtyChange(false)
  }, [dirty, onDirtyChange])

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (testTotal === undefined) return onSubmit({ clear, unclear }, null)
    const value = correct.trim()
    if (!/^\d+$/.test(value) || Number(value) > testTotal) {
      setInvalid(true)
      correctField.current?.focus()
      return
    }
    onSubmit({ clear, unclear }, { correct: Number(value), total: testTotal, mistakes })
  }

  return (
    <form className="feedback-form" onSubmit={submit} noValidate>
      {note && <p>{note}</p>}
      {testTotal !== undefined && (
        <>
          <label className="field">Правильних відповідей із {testTotal}
            <input className="field__number" ref={correctField} value={correct} inputMode="numeric" autoComplete="off" autoFocus required
              aria-invalid={invalid} aria-describedby={invalid ? errorId : undefined}
              onChange={(event) => { setCorrect(event.target.value); setInvalid(false) }} />
            {invalid && <span className="field__error" id={errorId} role="alert">Вкажіть ціле число від 0 до {testTotal}</span>}
          </label>
          <label className="field">Теми з помилками, необов’язково
            <textarea rows={2} maxLength={1000} value={mistakes} onChange={(event) => setMistakes(event.target.value)} />
          </label>
        </>
      )}
      <p>Кілька слів від новачка. Ці поля можна лишити порожніми й заповнити пізніше.</p>
      <label className="field">Що стало зрозуміло?
        <textarea rows={2} maxLength={1000} value={clear} autoFocus={testTotal === undefined} onChange={(event) => setClear(event.target.value)} />
      </label>
      <label className="field">Що лишилося незрозумілим?
        <textarea rows={2} maxLength={1000} value={unclear} onChange={(event) => setUnclear(event.target.value)} />
      </label>
      <div className="actions">
        <button type="submit" className="button button--primary">{submitLabel}</button>
        <button type="button" className="button button--soft" onClick={onCancel}>Скасувати</button>
      </div>
    </form>
  )
}
