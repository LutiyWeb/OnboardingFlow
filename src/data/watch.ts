import { demoUser } from '../session'
import { formatDays, plural } from './dates'
import type { Newcomer } from './newcomers'
import { compareByUrgency, viewOf } from './progress'

/*
 * Відстеження
 *
 * Керівник позначає співробітника, якого хоче тримати на контролі. Ім'я керівника
 * видно в картці всім. Після завершення адаптації позначка перестає діяти, а якщо
 * етап повернули в роботу, діє знову.
 */
export const canWatch = (person: Newcomer) => person.stages.some(({ completedOn }) => completedOn === null)

export const isWatched = (person: Newcomer) => person.watchedBy === demoUser.name && canWatch(person)

export function toggleWatch(person: Newcomer): Newcomer {
  return { ...person, watchedBy: isWatched(person) ? undefined : demoUser.name }
}

const maxNames = 3

/** Текст повідомлення про затримки тих, кого відстежують. null, якщо ніхто не затримується. */
export function watchedDelays(newcomers: Newcomer[], today: string) {
  const late = newcomers.filter(isWatched).map((person) => ({ person, view: viewOf(person, today) }))
    .filter(({ view }) => view.delay > 0)
    .sort((a, b) => compareByUrgency(a.view, b.view))
  if (late.length === 0) return null
  if (late.length === 1) {
    const [{ person, view }] = late
    return { id: person.id, title: `Затримка: ${person.name}`, text: `Етап «${view.current?.title}», +${formatDays(view.delay)}` }
  }
  const names = late.slice(0, maxNames).map(({ person, view }) => `${person.name}, +${formatDays(view.delay)}`)
  return {
    id: null,
    title: `Затримка: ${plural(late.length, 'співробітник', 'співробітники', 'співробітників')}`,
    text: names.join('; ') + (late.length > maxNames ? ` і ще ${late.length - maxNames}` : ''),
  }
}
