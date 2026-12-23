import { addDays, daysBetween } from './dates'
import type { Newcomer } from './newcomers'
import { compareByUrgency, viewOf } from './progress'
import type { NewcomerView } from './progress'

/*
 * Позначки календаря
 *
 * План — старт плюс терміни всіх етапів. Прогноз — фініш із progress.ts.
 * Хто встигає, має одну позначку на даті прогнозу. Якщо прогноз пізніший за план,
 * позначок дві: бліда на даті плану і яскрава на даті прогнозу.
 */
export type MarkKind = 'forecast' | 'on-time' | 'plan' | 'completed'
export type CalendarMark = { person: Newcomer; date: string; kind: MarkKind; late: number }

function marksOf(person: Newcomer, view: NewcomerView): CalendarMark[] {
  const date = view.finishDate
  if (!view.current) return [{ person, date, kind: 'completed', late: 0 }]
  const plan = addDays(person.startDate, view.totalDays - 1)
  const late = daysBetween(plan, date)
  if (late <= 0) return [{ person, date, kind: 'on-time', late: 0 }]
  return [{ person, date: plan, kind: 'plan', late }, { person, date, kind: 'forecast', late }]
}

/** Позначки за датами. В одному дні першими йдуть ті, хто запізнюється. */
export function calendarMarks(newcomers: Newcomer[], today: string) {
  const byDate = new Map<string, CalendarMark[]>()
  newcomers.map((person) => ({ person, view: viewOf(person, today) }))
    .sort((a, b) => compareByUrgency(a.view, b.view))
    .flatMap(({ person, view }) => marksOf(person, view))
    .forEach((mark) => byDate.set(mark.date, [...byDate.get(mark.date) ?? [], mark]))
  return byDate
}

/** Перше число місяця, зсунутого на delta. */
export function shiftMonth(month: string, delta: number) {
  const [year, number] = month.split('-').map(Number)
  return new Date(Date.UTC(year, number - 1 + delta, 1)).toISOString().slice(0, 10)
}

/** Повні тижні з понеділка, що накривають місяць. */
export function monthDays(month: string) {
  const weekday = (new Date(month + 'T00:00:00Z').getUTCDay() + 6) % 7
  const length = daysBetween(month, shiftMonth(month, 1))
  const cells = Math.ceil((weekday + length) / 7) * 7
  return Array.from({ length: cells }, (_, index) => addDays(month, index - weekday))
}
