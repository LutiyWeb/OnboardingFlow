// Дати зберігаються як календарні дні 'YYYY-MM-DD'. Різницю рахуємо через UTC,
// щоб часовий пояс і переведення годинника не зсували результат.
const msPerDay = 86_400_000

function dayNumber(date: string) {
  const [year, month, day] = date.split('-').map(Number)
  return Date.UTC(year, month - 1, day) / msPerDay
}

export function isDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const time = Date.parse(value + 'T00:00:00Z')
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === value
}

export function todayDate(now = new Date()) {
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())).toISOString().slice(0, 10)
}

export function addDays(date: string, days: number) {
  return new Date((dayNumber(date) + days) * msPerDay).toISOString().slice(0, 10)
}

export function daysBetween(from: string, to: string) {
  return dayNumber(to) - dayNumber(from)
}

const formatter = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'short', timeZone: 'UTC' })

// День і місяць не розриваються між рядками.
const keepTogether = (text: string) => text.replaceAll(' ', '\u00a0')

export function formatDate(date: string) {
  return keepTogether(formatter.format(new Date(dayNumber(date) * msPerDay)))
}

const longFormatter = new Intl.DateTimeFormat('uk-UA', { day: 'numeric', month: 'long', timeZone: 'UTC' })

export function formatLongDate(date: string) {
  return keepTogether(longFormatter.format(new Date(dayNumber(date) * msPerDay)))
}

const pluralRules = new Intl.PluralRules('uk')

export function plural(count: number, one: string, few: string, many: string) {
  const rule = pluralRules.select(count)
  return `${count}\u00a0${rule === 'one' ? one : rule === 'few' ? few : many}`
}

export const formatQuestions = (count: number) => plural(count, 'питання чекає', 'питання чекають', 'питань чекають')

export const formatDays = (count: number) => plural(count, 'день', 'дні', 'днів')

const monthFormatter = new Intl.DateTimeFormat('uk-UA', { month: 'long', timeZone: 'UTC' })

/** «Грудень 2026» */
export function formatMonth(date: string) {
  const name = monthFormatter.format(new Date(dayNumber(date) * msPerDay))
  return `${name[0].toUpperCase()}${name.slice(1)} ${date.slice(0, 4)}`
}
