import { formatDate, formatDays } from './dates'
import { nowStamp } from './history'
import { lowerFirst } from './labels'
import type { Newcomer, Notice } from './newcomers'
import type { StageView } from './progress'

/** Готовий текст для відповідального. Факти беремо з етапу, керівник може все поправити. */
export function draftNotice(person: Newcomer, stage: StageView) {
  if (stage.delay === 0) return `${person.name}, етап «${stage.title}»: як просувається?`
  const open = stage.items.filter((item) => !stage.record.doneItems.includes(item.id)).map((item) => lowerFirst(item.title))
  return [
    `${person.name} затримується на етапі «${stage.title}»: триває ${formatDays(stage.actualDays)} замість ${stage.days}.`,
    open.length > 0 ? `Лишилося: ${open.join('; ')}.` : 'Усі пункти зроблено, етап не закрито.',
    'Що заважає завершити етап?',
  ].join(' ')
}

/**
 * Єдине місце відправлення. Бекенда поки немає, тому назовні нічого не йде: повертаємо лише запис про повідомлення.
 * Справжнє відправлення (пошта, Slack) підключати тут, а запис повертати після відповіді сервера.
 */
export function sendNotice(to: string, text: string): Notice {
  return { to, text: text.trim(), at: nowStamp() }
}

/** «сьогодні, 12:50» або «22 груд., 12:50». */
export function noticeTime({ at }: Notice, today: string) {
  const [date, time] = at.split('T')
  return `${date === today ? 'сьогодні' : formatDate(date)}, ${time.slice(0, 5)}`
}
