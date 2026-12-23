import { useCallback, useId, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { formatDate, formatDays, plural } from '../data/dates'
import type { Feedback, TestResult } from '../data/newcomers'
import { noticeTime } from '../data/notice'
import type { PlanItem } from '../data/plans'
import { hasTestGaps } from '../data/progress'
import type { StageState, StageView } from '../data/progress'
import FeedbackForm from './FeedbackForm'
import Icon from './Icon'

const stateLabels: Record<StageState, string> = { completed: 'Завершено', current: 'Поточний', upcoming: 'Попереду' }

function StageSummary({ stage, number }: { stage: StageView; number: number }) {
  const { state, record } = stage
  return (
    <>
      <span className="stage__marker">{state === 'completed' && <Icon name="check" size={16} />}</span>
      <span className="stage__title">
        {number}. {stage.title}
        {state === 'completed' && record.test && (
          <span className="stage__test">
            Тест {record.test.correct} з {record.test.total}
            {hasTestGaps(stage) && <> · <span className="delay-text">є прогалини</span></>}
          </span>
        )}
      </span>
      <span className="stage__state">
        {state !== 'current' && <span className="sr-only">{stateLabels[state]}, </span>}
        {state === 'completed' && record.completedOn && formatDate(record.completedOn)}
        {state === 'current' && stateLabels.current}
        {state === 'upcoming' && `орієнтовно ${formatDays(stage.days)}`}
      </span>
      <Icon name="chevron" size={16} />
    </>
  )
}

function actualText(stage: StageView) {
  const { state, startedOn, actualDays, record } = stage
  if (state === 'upcoming' || startedOn === null) return 'Ще не почався'
  if (state === 'current') {
    return actualDays === 0 ? `Почнеться ${formatDate(startedOn)}` : `Триває ${formatDays(actualDays)}, з\u00a0${formatDate(startedOn)}`
  }
  if (actualDays === 0) return `Того ж дня, ${formatDate(startedOn)}`
  return `${formatDays(actualDays)}, ${formatDate(startedOn)} – ${formatDate(record.completedOn ?? startedOn)}`
}

export default function StageCard({ stage, number, open, canComplete, canUndo, today, watchButton, onToggle, onNotify, onToggleItem, onComplete, onUndo, onFeedback, onDirtyChange }: {
  stage: StageView
  number: number
  open: boolean
  /** Етап не можна завершити до першого дня новачка. */
  canComplete: boolean
  canUndo: boolean
  today: string
  /** Стоїть у парі із завершенням поточного етапу. */
  watchButton: ReactNode
  onToggle: () => void
  /** Відкриває повідомлення відповідальному. */
  onNotify: () => void
  onToggleItem: (itemId: string) => void
  onComplete: (feedback: Feedback, test: TestResult) => void
  onUndo: () => void
  onFeedback: (feedback: Feedback) => void
  onDirtyChange: (stageId: string, dirty: boolean) => void
}) {
  const [editing, setEditing] = useState(false)
  const header = useRef<HTMLButtonElement>(null)
  const bodyId = useId()
  const { state, record, items } = stage
  const reportDirty = useCallback((dirty: boolean) => onDirtyChange(stage.id, dirty), [onDirtyChange, stage.id])
  const [shownState, setShownState] = useState(state)
  const { clear, unclear } = record.feedback
  const mistakes = state === 'completed' && record.test ? record.test.mistakes : ''
  const left = items.length - record.doneItems.length

  // Етап завершили або повернули в роботу: незбережена форма більше не потрібна.
  if (shownState !== state) {
    setShownState(state)
    setEditing(false)
  }

  // Форма зникає, тому фокус переходить на заголовок. Після завершення чи повернення етапу фокус переносить панель.
  function closeForm() {
    setEditing(false)
    header.current?.focus()
  }

  function submit(feedback: Feedback, test: TestResult | null) {
    if (test) return onComplete(feedback, test)
    onFeedback(feedback)
    closeForm()
  }

  function group(title: string, kind: PlanItem['kind']) {
    return (
      <fieldset className="stage__items" disabled={state === 'upcoming'}>
        <legend>{title}</legend>
        {items.filter((item) => item.kind === kind).map((item) => (
          <label key={item.id}>
            <input type="checkbox" checked={record.doneItems.includes(item.id)} onChange={() => onToggleItem(item.id)} />
            {item.title}
          </label>
        ))}
      </fieldset>
    )
  }

  return (
    <li className={`stage stage--${state}` + (stage.delay > 0 ? ' is-delayed' : '')}>
      <h4>
        <button type="button" className="stage__header" ref={header} aria-expanded={open} aria-controls={bodyId} onClick={onToggle}>
          <StageSummary stage={stage} number={number} />
        </button>
      </h4>
      <div className="stage__collapse" id={bodyId} inert={!open}>
        <div><div className="stage__body">
          <dl className="facts facts--stage">
            <div><dt>Орієнтовно</dt><dd>{formatDays(stage.days)}</dd></div>
            <div><dt>Фактично</dt><dd className={stage.delay > 0 ? 'delay-text' : undefined}>{actualText(stage)}</dd></div>
            <div>
              <dt>Відповідальний</dt>
              <dd>
                {state === 'current' && record.responsible
                  ? <button type="button" className="text-link" aria-haspopup="dialog" aria-label={`Повідомити: ${record.responsible}`} onClick={onNotify}>
                      {record.responsible}
                    </button>
                  : record.responsible}
              </dd>
              {state === 'current' && record.notice?.to === record.responsible && (
                <dd className="stage__notice">Сповіщено {noticeTime(record.notice, today)}</dd>
              )}
            </div>
          </dl>
          {group('Процеси', 'process')}
          {group('Документи', 'document')}

          {!editing && state !== 'completed' && (
            <p className="stage__test">Наприкінці тест, прохідний бал {stage.test.passing} з {stage.test.total}</p>
          )}
          {!editing && (mistakes || clear || unclear) && (
            <dl className="feedback">
              {mistakes && <div><dt>Теми з помилками в тесті</dt><dd>{mistakes}</dd></div>}
              {clear && <div><dt>Стало зрозуміло</dt><dd>{clear}</dd></div>}
              {unclear && <div><dt>Лишилося незрозумілим</dt><dd>{unclear}</dd></div>}
            </dl>
          )}
          {editing && (
            <FeedbackForm initial={record.feedback} initialTest={record.test} testTotal={state === 'current' ? stage.test.total : undefined}
              submitLabel={state === 'current' ? 'Завершити етап' : 'Зберегти'}
              note={state === 'current' && left > 0 ? `Не відмічено ${plural(left, 'пункт', 'пункти', 'пунктів')}. Етап усе одно можна завершити.` : undefined}
              onDirtyChange={reportDirty} onSubmit={submit} onCancel={closeForm} />
          )}
          {!editing && state === 'current' && (
            <div className="actions actions--pair">
              {canComplete && <button type="button" className="button button--primary" onClick={() => setEditing(true)}>Завершити етап</button>}
              {watchButton}
            </div>
          )}
          {!editing && state === 'completed' && (
            <div className="actions">
              <button type="button" className="button button--soft" onClick={() => setEditing(true)}>
                {clear || unclear ? 'Змінити фідбек' : 'Додати фідбек'}
              </button>
              {canUndo && <button type="button" className="button button--soft" onClick={onUndo}>Повернути в роботу</button>}
            </div>
          )}
        </div></div>
      </div>
    </li>
  )
}
