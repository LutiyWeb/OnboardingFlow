import { useCallback, useEffect, useRef, useState } from 'react'
import { formatDate, formatDays, formatLongDate } from '../data/dates'
import type { Newcomer } from '../data/newcomers'
import { positionPlans } from '../data/plans'
import { draftNotice } from '../data/notice'
import { completeStage, delayText, saveFeedback, saveNotice, statusLabels, toggleItem, undoCompletion } from '../data/progress'
import type { NewcomerView } from '../data/progress'
import { useInbox } from '../data/useInbox'
import { useToast } from '../toast'
import Icon from './Icon'
import NoticeDialog from './NoticeDialog'
import SidePanel from './SidePanel'
import StageBar from './StageBar'
import StageCard from './StageCard'
import WatchButton, { WatchSubtitle } from './WatchButton'

export default function NewcomerPanel({ person, view, today, problem, onChange, onClose }: {
  person: Newcomer
  view: NewcomerView
  today: string
  problem: string
  onChange: (change: (person: Newcomer) => Newcomer) => boolean
  onClose: () => void
}) {
  const { current, gaps } = view
  const toast = useToast()
  /** Зміна з повідомленням про успіх. Про невдалий запис повідомляє сховище. */
  function change(title: string, stage: string, apply: (person: Newcomer) => Newcomer) {
    if (onChange(apply)) toast.show({ type: 'success', title, text: `${person.name}: ${stage}` })
  }
  const decisions = useInbox().done.filter(({ card }) => card.newcomerId === person.id)

  // Незбережені форми етапів: перед закриттям панель перепитає.
  const [dirtyIds, setDirtyIds] = useState<string[]>([])
  const changeDirty = useCallback((id: string, dirty: boolean) =>
    setDirtyIds((ids) => dirty ? [...ids.filter((value) => value !== id), id] : ids.filter((value) => value !== id)), [])

  const [notifying, setNotifying] = useState(false)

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

  return (
    <SidePanel variant="wide" dirty={dirtyIds.length > 0} title={person.name} onClose={onClose}
      subtitle={<WatchSubtitle text={positionPlans[person.position].title} person={person} />}>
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
            canComplete={person.startDate <= today} today={today} watchButton={<WatchButton person={person} />} onNotify={() => setNotifying(true)}
            open={openIds.includes(stage.id)} onToggle={() => toggleStage(stage.id)}
            onToggleItem={(itemId) => onChange((value) => toggleItem(value, stage.id, itemId))}
            onComplete={(feedback, test) =>
              change('Етап завершено', stage.title, (value) => completeStage(value, feedback, test, today))}
            onUndo={() => change('Етап повернено в роботу', stage.title, undoCompletion)}
            onDirtyChange={changeDirty}
            onFeedback={(feedback) => change('Фідбек збережено', stage.title, (value) => saveFeedback(value, stage.id, feedback))} />
        ))}
      </ol>
      {notifying && current && (
        <NoticeDialog to={current.record.responsible} today={today} draft={draftNotice(person, current)}
          last={current.record.notice?.to === current.record.responsible ? current.record.notice : undefined}
          onSend={(notice) => onChange((value) => saveNotice(value, current.id, notice))}
          onClose={() => setNotifying(false)} />
      )}
    </SidePanel>
  )
}
