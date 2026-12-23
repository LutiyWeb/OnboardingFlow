import { daysBetween, formatDate, formatDays, formatLongDate } from './dates'
import { delayText } from './progress'
import type { NewcomerView } from './progress'

/** Для середини речення. Абревіатури на кшталт «UI» лишаються великими літерами. */
export function lowerFirst(text: string) {
  return /^\p{Lu}\p{Ll}/u.test(text) ? text[0].toLowerCase() + text.slice(1) : text
}

export function leftText(view: NewcomerView, today: string) {
  if (!view.current) return `Завершено ${formatDate(view.finishDate)}`
  const days = daysBetween(today, view.finishDate)
  if (days === 0) return 'Останній день'
  return `${days % 10 === 1 && days % 100 !== 11 ? 'Залишився' : 'Залишилося'} ${formatDays(days)}`
}

export function shortDelay(view: NewcomerView) {
  return view.delay > 0 ? `+${formatDays(view.delay)}` : ''
}

/** Опис шкали для скринрідера. */
export function describe(startDate: string, view: NewcomerView) {
  const { stages, current, progress, finishDate } = view
  return [
    `Старт ${formatLongDate(startDate)}, ${current ? 'орієнтовний фініш' : 'фініш'} ${formatLongDate(finishDate)}.`,
    current ? `Поточний етап «${current.title}», ${stages.indexOf(current) + 1} з ${stages.length}.` : 'Усі етапи завершено.',
    `Виконано ${progress}%.`,
    view.delay > 0 ? `${delayText(view)}.` : '',
  ].filter(Boolean).join(' ')
}
