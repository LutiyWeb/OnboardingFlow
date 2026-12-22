import { daysBetween } from './dates'
import type { Newcomer } from './newcomers'
import { compareByUrgency, viewOf } from './progress'
import type { NewcomerView } from './progress'

export type PersonView = { person: Newcomer; view: NewcomerView }

/** Зведення для керівника. Усе рахується з тих самих даних, що й список співробітників. */
export function overviewOf(newcomers: Newcomer[], today: string) {
  const people = newcomers
    .map((person): PersonView => ({ person, view: viewOf(person, today) }))
    .sort((a, b) => compareByUrgency(a.view, b.view))
  const active = people.filter(({ view }) => view.current !== null)

  return {
    people,
    stuck: active.filter(({ view }) => view.delay > 0),
    finishes: active
      .map((item) => ({ ...item, daysLeft: Math.max(daysBetween(today, item.view.finishDate), 0) }))
      .sort((a, b) => a.daysLeft - b.daysLeft),
    activeCount: active.length,
    completedCount: people.length - active.length,
    averageProgress: active.length
      ? Math.round(active.reduce((sum, { view }) => sum + view.progress, 0) / active.length)
      : null,
  }
}
