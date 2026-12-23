import { addDays, daysBetween } from './dates'
import type { Newcomer } from './newcomers'
import { positionPlans } from './plans'
import { viewOf } from './progress'

/** Періоди ковзні: останні 7 або 30 днів разом із сьогоднішнім. */
export const periodDays = { week: 7, month: 30 } as const
export type PeriodId = keyof typeof periodDays

export type StageStat = {
  title: string
  /** Назва позиції, для спільного етапу null. */
  position: string | null
  people: number
  delayed: number
}

export type PeriodStats = {
  from: string
  to: string
  finished: number
  /** Вклалися в термін усієї програми. */
  onTime: number
  /**
   * На скільки днів у середньому розійшлися з планом ті, хто завершив: більше нуля — довше, null — ніхто не завершив.
   * Кожного порівнюємо з терміном його позиції, бо самі терміни в позицій різні.
   */
  averageDeviation: number | null
  /** Усі, хто проходив адаптацію в цей період, і ті з них, хто тоді затримувався. */
  active: number
  delayed: number
  delayedShare: number | null
  /** Етапи із затримками, найгірший перший. */
  stages: StageStat[]
}

const average = (values: number[]) =>
  values.length ? Math.round(values.reduce((sum, value) => sum + value, 0) / values.length) : null

function statsOf(people: Newcomer[], from: string, to: string, today: string): PeriodStats {
  const overlaps = (start: string, end: string) => start <= to && end >= from
  const finished: { actual: number; planned: number }[] = []
  const stages = new Map<string, StageStat>()
  let active = 0
  let delayed = 0

  for (const person of people) {
    const view = viewOf(person, today)
    if (!overlaps(person.startDate, view.current ? today : view.finishDate)) continue
    active += 1
    if (!view.current && view.finishDate <= to) {
      finished.push({ actual: daysBetween(person.startDate, view.finishDate) + 1, planned: view.totalDays })
    }

    let wasDelayed = false
    for (const stage of view.stages) {
      const end = stage.record.completedOn ?? today
      if (stage.startedOn === null || !overlaps(stage.startedOn, end)) continue
      // Затримка починається наступного дня після терміну етапу. Враховуємо її, лише якщо вона припала на цей період.
      const lateFrom = addDays(stage.startedOn, stage.days)
      const isLate = lateFrom <= end && overlaps(lateFrom, end)
      const shared = Object.values(positionPlans).every((plan) => plan.stages.some(({ title }) => title === stage.title))
      const stat = stages.get(stage.title) ??
        { title: stage.title, position: shared ? null : positionPlans[person.position].title, people: 0, delayed: 0 }
      stages.set(stage.title, { ...stat, people: stat.people + 1, delayed: stat.delayed + Number(isLate) })
      wasDelayed ||= isLate
    }
    delayed += Number(wasDelayed)
  }

  return {
    from, to, active, delayed,
    finished: finished.length,
    onTime: finished.filter(({ actual, planned }) => actual <= planned).length,
    averageDeviation: average(finished.map(({ actual, planned }) => actual - planned)),
    delayedShare: active ? Math.round((delayed / active) * 100) : null,
    stages: [...stages.values()].filter((stage) => stage.delayed > 0)
      .sort((a, b) => b.delayed - a.delayed || b.delayed / b.people - a.delayed / a.people),
  }
}

/** Вибраний період і такий самий за довжиною перед ним. */
export function analyticsOf(people: Newcomer[], period: PeriodId, today: string) {
  const days = periodDays[period]
  const from = addDays(today, 1 - days)
  return {
    now: statsOf(people, from, today, today),
    before: statsOf(people, addDays(from, -days), addDays(from, -1), today),
  }
}

/** Проблема в самому етапі, а не в людях: на ньому затрималися щонайменше двоє й не менше половини. */
export const isBottleneck = ({ people, delayed }: StageStat) => delayed >= 2 && delayed * 2 >= people
