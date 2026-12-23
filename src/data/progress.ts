import { addDays, daysBetween, formatDays } from './dates'
import type { Feedback, Newcomer, Notice, StageRecord, TestResult } from './newcomers'
import { positionPlans } from './plans'
import type { StageTemplate } from './plans'

/*
 * Правило затримки
 *
 * 1. Поточний етап — це перший незавершений.
 * 2. Перший етап починається в день старту, кожен наступний — наступного дня
 *    після фактичного завершення попереднього.
 * 3. Якщо поточний етап триває довше за орієнтовний термін, людина затримується
 *    на ньому на різницю в календарних днях. П'ятиденний етап на шостий день —
 *    це затримка на 1 день.
 * 4. Запізнення на вже завершених етапах не робить людину відсталою, а лише
 *    зсуває орієнтовний фініш.
 *
 * Прогрес — частка термінів: завершені етапи цілком плюс частина поточного
 * за відміченими пунктами. На статус він не впливає.
 */

export type StageState = 'completed' | 'current' | 'upcoming'
export type Status = 'delayed' | 'first-day' | 'on-track' | 'completed'

export type StageView = StageTemplate & {
  record: StageRecord
  state: StageState
  /** Фактичний початок, для майбутніх етапів null. */
  startedOn: string | null
  /** Скільки днів тривав або триває етап разом із сьогоднішнім. */
  actualDays: number
  delay: number
}

/** Етап із результатом, нижчим за прохідний бал. */
export type WeakStage = StageView & { record: StageRecord & { test: TestResult } }

export type NewcomerView = {
  stages: StageView[]
  current: StageView | null
  lastCompleted: StageView | null
  totalDays: number
  /** Для завершеної адаптації — фактична дата, інакше орієнтовна. */
  finishDate: string
  progress: number
  delay: number
  status: Status
  /** Етапи, після яких лишилося щось незрозуміле. */
  gaps: StageView[]
  /** Етапи зі слабким результатом тесту. */
  weak: WeakStage[]
}

export const statusLabels: Record<Status, string> = {
  delayed: 'Затримка',
  'first-day': 'Перший день',
  'on-track': 'За планом',
  completed: 'Завершено',
}

/** Прогалини рахуємо з результату й не зберігаємо. Повернений у роботу етап не оцінюємо. */
export function hasTestGaps(stage: StageView): stage is WeakStage {
  return stage.state === 'completed' && stage.record.test !== null && stage.record.test.correct < stage.test.passing
}

export function weakResults(newcomers: Newcomer[], today: string) {
  return newcomers.flatMap((person) => viewOf(person, today).weak.map((stage) => ({ person, stage, result: stage.record.test })))
}

export function viewOf(person: Newcomer, today: string): NewcomerView {
  const templates = positionPlans[person.position].stages
  const currentIndex = person.stages.findIndex((record) => record.completedOn === null)
  let nextStart = person.startDate

  const stages = templates.map((template, index): StageView => {
    const record = person.stages[index]
    if (record.completedOn !== null) {
      const startedOn = nextStart < record.completedOn ? nextStart : record.completedOn
      // Кілька етапів можна завершити за один день, тоді новий триває 0 днів.
      const actualDays = Math.max(daysBetween(nextStart, record.completedOn) + 1, 0)
      nextStart = addDays(record.completedOn, 1)
      return { ...template, record, state: 'completed', startedOn, actualDays, delay: 0 }
    }
    if (index === currentIndex) {
      const actualDays = Math.max(daysBetween(nextStart, today) + 1, 0)
      const delay = Math.max(actualDays - template.days, 0)
      return { ...template, record, state: 'current', startedOn: nextStart, actualDays, delay }
    }
    return { ...template, record, state: 'upcoming', startedOn: null, actualDays: 0, delay: 0 }
  })

  const current = stages[currentIndex] ?? null
  const completed = stages.filter((stage) => stage.state === 'completed')
  const lastCompleted = completed[completed.length - 1] ?? null
  const totalDays = stages.reduce((sum, stage) => sum + stage.days, 0)
  const doneDays = completed.reduce((sum, stage) => sum + stage.days, 0)
  const currentDone = current ? current.days * itemsShare(current) : 0

  return {
    stages,
    current,
    lastCompleted,
    totalDays,
    finishDate: finishDate(stages, current, today, person.startDate),
    progress: current ? Math.min(Math.round(((doneDays + currentDone) / totalDays) * 100), 99) : 100,
    delay: current?.delay ?? 0,
    status: !current ? 'completed'
      : current.delay > 0 ? 'delayed'
        : daysBetween(person.startDate, today) <= 0 ? 'first-day' : 'on-track',
    gaps: stages.filter((stage) => stage.record.feedback.unclear.trim() !== ''),
    weak: stages.filter(hasTestGaps),
  }
}

export function itemsShare(stage: StageView) {
  return stage.record.doneItems.length / stage.items.length
}

function finishDate(stages: StageView[], current: StageView | null, today: string, startDate: string) {
  if (!current) return stages[stages.length - 1].record.completedOn ?? today
  const estimatedEnd = addDays(current.startedOn ?? startDate, current.days - 1)
  const currentEnd = estimatedEnd > today ? estimatedEnd : today
  const upcomingDays = stages.reduce((sum, stage) => sum + (stage.state === 'upcoming' ? stage.days : 0), 0)
  return addDays(currentEnd, upcomingDays)
}

export function delayText(view: NewcomerView) {
  return view.current && view.delay > 0
    ? `Затримка на етапі «${view.current.title}» на ${formatDays(view.delay)}`
    : ''
}

const statusOrder: Status[] = ['delayed', 'first-day', 'on-track', 'completed']

/** Спершу найдовші затримки, далі за найближчим фінішем. */
export function compareByUrgency(a: NewcomerView, b: NewcomerView) {
  return statusOrder.indexOf(a.status) - statusOrder.indexOf(b.status) ||
    b.delay - a.delay || a.finishDate.localeCompare(b.finishDate)
}

function changeStage(person: Newcomer, stageId: string, change: (record: StageRecord) => StageRecord): Newcomer {
  return { ...person, stages: person.stages.map((record) => record.stageId === stageId ? change(record) : record) }
}

export function toggleItem(person: Newcomer, stageId: string, itemId: string) {
  return changeStage(person, stageId, (record) => ({
    ...record,
    doneItems: record.doneItems.includes(itemId)
      ? record.doneItems.filter((id) => id !== itemId)
      : [...record.doneItems, itemId],
  }))
}

export function saveFeedback(person: Newcomer, stageId: string, feedback: Feedback) {
  return changeStage(person, stageId, (record) => ({
    ...record, feedback: { clear: feedback.clear.trim(), unclear: feedback.unclear.trim() },
  }))
}

export function saveNotice(person: Newcomer, stageId: string, notice: Notice) {
  return changeStage(person, stageId, (record) => ({ ...record, notice }))
}

export function completeStage(person: Newcomer, feedback: Feedback, test: TestResult, today: string) {
  const current = person.stages.find((record) => record.completedOn === null)
  if (!current) return person
  return saveFeedback(
    changeStage(person, current.stageId, (record) => ({ ...record, completedOn: today, test: { ...test, mistakes: test.mistakes.trim() } })), current.stageId, feedback,
  )
}

/** Повертає в роботу останній завершений етап. Пункти й фідбек лишаються. */
export function undoCompletion(person: Newcomer) {
  const last = person.stages.filter((record) => record.completedOn !== null).pop()
  return last ? changeStage(person, last.stageId, (record) => ({ ...record, completedOn: null })) : person
}
