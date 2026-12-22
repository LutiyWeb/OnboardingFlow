import { addDays, formatDate } from './dates'
import type { InboxCard, InboxState } from './inbox'

/*
 * Історія картки. Дії людей зберігаються, а початок (запит, передача ментором, затримка чи тест)
 * відновлюється з фактів, щоб не записувати його двічі.
 */

export type CardStatus = 'new' | 'working' | 'done'
export const statusTitles: Record<CardStatus, string> = { new: 'Нові', working: 'В роботі', done: 'Вирішено' }

export type HistoryAction =
  | { type: 'moved'; from: CardStatus; to: CardStatus; note?: string }
  | { type: 'due'; from: string; to: string }

/** at — місцевий час 'YYYY-MM-DDTHH:mm:ss' або лише дата, якщо точний час невідомий. */
export type HistoryEntry = { cardId: string; at: string; by: string; action: HistoryAction }

export type HistoryLine = { at: string; by: string; title: string; note?: string }

/** Скільки часу поспіль змінені терміни вважаємо однією правкою: поле дати змінюється з кожною цифрою. */
const sameEditMs = 5 * 60_000

export function nowStamp(now = new Date()) {
  const two = (value: number) => String(value).padStart(2, '0')
  return `${now.getFullYear()}-${two(now.getMonth() + 1)}-${two(now.getDate())}` +
    `T${two(now.getHours())}:${two(now.getMinutes())}:${two(now.getSeconds())}`
}

export function addEntry(history: HistoryEntry[], entry: HistoryEntry): HistoryEntry[] {
  const { action } = entry
  if (action.type !== 'due') return [...history, entry]
  if (action.from === action.to) return history
  const last = history.findLast(({ cardId }) => cardId === entry.cardId)
  if (last?.action.type !== 'due' || last.by !== entry.by || Date.parse(entry.at) - Date.parse(last.at) > sameEditMs) {
    return [...history, entry]
  }
  const others = history.filter((item) => item !== last)
  return last.action.from === action.to ? others : [...others, { ...entry, action: { ...action, from: last.action.from } }]
}

const stamp = (date: string, time?: string) => time ? `${date}T${time}:00` : date

function firstLines(card: InboxCard, state: InboxState): HistoryLine[] {
  if (card.kind === 'delay') return [{ at: card.since, by: 'Автоматично', title: 'Почалася затримка' }]
  if (card.kind === 'test') return [{ at: card.since, by: 'Автоматично', title: 'Тест нижче прохідного бала' }]
  const request = state.requests.find(({ id }) => `request:${id}` === card.id)
  if (!request) return []
  return [
    { at: stamp(request.createdOn, request.createdTime), by: card.name, title: 'Запит створено' },
    request.reason === 'forwarded'
      ? { at: stamp(request.createdOn, request.forwardedTime), by: request.mentor, title: 'Передано керівнику' }
      : { at: stamp(addDays(request.createdOn, 1), request.createdTime), by: 'Автоматично', title: 'Передано керівнику', note: 'Ментор не відповів за день' },
  ]
}

/** Нові записи зверху. */
export function historyOf(card: InboxCard, state: InboxState): HistoryLine[] {
  const actions = state.history.filter(({ cardId }) => cardId === card.id).map(({ at, by, action }): HistoryLine =>
    action.type === 'moved'
      ? { at, by, title: `${statusTitles[action.from]} → ${statusTitles[action.to]}`, note: action.note }
      : { at, by, title: 'Змінено термін', note: `${formatDate(action.from)} → ${formatDate(action.to)}` })
  return [...firstLines(card, state), ...actions]
    .map((line, index) => ({ line, index }))
    .sort((a, b) => b.line.at.localeCompare(a.line.at) || b.index - a.index)
    .map(({ line }) => line)
}

/** «22 груд., 14:05» або лише дата. */
export function formatStamp(at: string) {
  const [date, time] = at.split('T')
  return time ? `${formatDate(date)}, ${time.slice(0, 5)}` : formatDate(date)
}
