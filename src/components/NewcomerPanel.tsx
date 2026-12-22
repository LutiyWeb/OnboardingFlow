import { useEffect, useRef } from 'react'
import { formatDate, formatDays } from '../data/dates'
import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import { completeStage, delayText, saveFeedback, statusLabels, toggleItem, undoCompletion } from '../data/progress'
import type { NewcomerView } from '../data/progress'
import Icon from './Icon'
import StageBar from './StageBar'
import StageCard from './StageCard'

export default function NewcomerPanel({ person, view, today, problem, onChange, onClose }: {
  person: Newcomer
  view: NewcomerView
  today: string
  problem: string
  onChange: (change: (person: Newcomer) => Newcomer) => void
  onClose: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { current, gaps } = view

  // Модальний dialog сам тримає фокус, закривається з Esc і повертає фокус у список.
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])

  // Поточний етап змінився: список етапів створюється заново, розкритий лише поточний, фокус іде на нього.
  const stageList = useRef<HTMLOListElement>(null)
  const currentId = current?.id
  const shownId = useRef(currentId)
  useEffect(() => {
    if (shownId.current === currentId) return
    shownId.current = currentId
    stageList.current?.querySelector<HTMLElement>('.stage--current > summary, li:last-child > .stage--completed > summary')?.focus()
  }, [currentId])

  // Подія close приходить із запізненням, тому список оновлюємо одразу.
  function close() {
    dialog.current?.close()
    onClose()
  }

  return (
    <dialog className="panel" ref={dialog} aria-labelledby="panel-title" onClose={onClose}
      onClick={(event) => { if (event.target === dialog.current) close() }}>
      <div className="panel__inner">
        <header className="panel__header">
          <div>
            <h2 id="panel-title">{person.name}</h2>
            <p>{positionPlans[person.position].title}</p>
          </div>
          <button type="button" className="icon-button" aria-label="Закрити" title="Закрити" onClick={close}>
            <Icon name="close" size={16} />
          </button>
        </header>
        <div className="panel__body">
          {problem && <p className="notice" role="alert">{problem}</p>}
          <p className={view.delay > 0 ? 'delay-text' : undefined} role="status">{delayText(view) || statusLabels[view.status]}</p>
          <div>
            <StageBar startDate={person.startDate} view={view} />
            <div className="panel__caption" aria-hidden="true">
              <span>{formatDate(person.startDate)}</span>
              <span>Виконано {view.progress}%</span>
              <span>{current && 'орієнтовно '}{formatDate(view.finishDate)}</span>
            </div>
          </div>
          <dl className="facts">
            <div><dt>Старт</dt><dd>{formatDate(person.startDate)}</dd></div>
            <div><dt>{current ? 'Орієнтовний фініш' : 'Фініш'}</dt><dd>{formatDate(view.finishDate)}</dd></div>
            <div><dt>Термін за планом</dt><dd>орієнтовно {formatDays(view.totalDays)}</dd></div>
          </dl>
          {gaps.length > 0 && (
            <section className="gaps" aria-labelledby="gaps-title">
              <h3 id="gaps-title"><Icon name="question" size={16} />Що лишилося незрозумілим</h3>
              <ul>{gaps.map((stage) => <li key={stage.id}><span>{stage.title}</span>{stage.record.feedback.unclear}</li>)}</ul>
            </section>
          )}
          <h3>Етапи</h3>
          <ol className="stages" ref={stageList} key={currentId ?? 'completed'}>
            {view.stages.map((stage, index) => (
              <StageCard key={stage.id} stage={stage} number={index + 1} canUndo={stage === view.lastCompleted}
                onToggleItem={(itemId) => onChange((value) => toggleItem(value, stage.id, itemId))}
                onComplete={(feedback) => onChange((value) => completeStage(value, feedback, today))}
                onUndo={() => onChange(undoCompletion)}
                onFeedback={(feedback) => onChange((value) => saveFeedback(value, stage.id, feedback))} />
            ))}
          </ol>
        </div>
      </div>
    </dialog>
  )
}
