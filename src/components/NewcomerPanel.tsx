import { useEffect, useRef, useState } from 'react'
import { formatDate, formatDays, formatLongDate } from '../data/dates'
import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import { completeStage, delayText, saveFeedback, statusLabels, toggleItem, undoCompletion } from '../data/progress'
import type { NewcomerView } from '../data/progress'
import { useInbox } from '../data/useInbox'
import { useToastsInside } from '../toast'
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
  const decisions = useInbox().done.filter(({ card }) => card.newcomerId === person.id)

  // Модальний dialog сам тримає фокус, закривається з Esc і повертає фокус у список.
  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])
  useToastsInside(dialog)

  // Розкритий лише поточний етап. Коли він змінюється, набір розкритих починається заново.
  const currentId = current?.id
  const [openIds, setOpenIds] = useState(currentId ? [currentId] : [])
  const [shownId, setShownId] = useState(currentId)
  if (shownId !== currentId) {
    setShownId(currentId)
    setOpenIds(currentId ? [currentId] : [])
  }
  const toggleStage = (id: string) =>
    setOpenIds((ids) => ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id])

  // Фокус переходить на новий поточний етап одразу, а прокрутка чекає, доки закінчиться анімація.
  const stageList = useRef<HTMLOListElement>(null)
  const focusedId = useRef(currentId)
  useEffect(() => {
    if (focusedId.current === currentId) return
    focusedId.current = currentId
    const list = stageList.current
    const header = list?.querySelector<HTMLElement>('.stage--current .stage__header, .stage--completed:last-child .stage__header')
    if (!list || !header) return
    header.focus({ preventScroll: true })
    void Promise.allSettled(list.getAnimations({ subtree: true }).map((animation) => animation.finished))
      .then(() => header.scrollIntoView({ block: 'nearest' }))
  }, [currentId])

  // Панель спершу виїжджає, а потім закривається й повертає фокус на рядок.
  const [closing, setClosing] = useState(false)
  const close = () => setClosing(true)
  useEffect(() => {
    const panel = dialog.current
    if (!closing || !panel) return
    void Promise.allSettled(panel.getAnimations().map((animation) => animation.finished)).then(() => panel.close())
  }, [closing])

  return (
    <dialog className={'panel' + (closing ? ' is-closing' : '')} ref={dialog} aria-labelledby="panel-title" onClose={onClose}
      onCancel={(event) => { event.preventDefault(); close() }}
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
          <p className={view.delay > 0 ? 'delay-text' : undefined} role="status">
            {delayText(view) || (person.startDate > today ? `Починає ${formatLongDate(person.startDate)}` : statusLabels[view.status])}
          </p>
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
          {decisions.length > 0 && (
            <section className="gaps" aria-labelledby="decisions-title">
              <h3 id="decisions-title">Рішення керівника</h3>
              <ul>{decisions.map(({ card, resolution }) => <li key={card.id}><span>{card.text}</span>{resolution}</li>)}</ul>
            </section>
          )}
          <h3>Етапи</h3>
          <ol className="stages" ref={stageList}>
            {view.stages.map((stage, index) => (
              <StageCard key={stage.id} stage={stage} number={index + 1} canUndo={stage === view.lastCompleted}
                canComplete={person.startDate <= today}
                open={openIds.includes(stage.id)} onToggle={() => toggleStage(stage.id)}
                onToggleItem={(itemId) => onChange((value) => toggleItem(value, stage.id, itemId))}
                onComplete={(feedback, test) => onChange((value) => completeStage(value, feedback, test, today))}
                onUndo={() => onChange(undoCompletion)}
                onFeedback={(feedback) => onChange((value) => saveFeedback(value, stage.id, feedback))} />
            ))}
          </ol>
        </div>
      </div>
    </dialog>
  )
}
