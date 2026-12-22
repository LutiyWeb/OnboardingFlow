import { addDays, daysBetween, todayDate } from './dates'

export type Newcomer = {
  id: string
  name: string
  position: string
  mentor: string
  startDate: string
  /** Останній день адаптації включно. */
  finishDate: string
  /** Виконано задач адаптації, 0–100. */
  progress: number
  overdueTasks: number
  needsMentorHelp?: boolean
}

export type Stage = { name: string; firstDay: number; lastDay: number }
export type Status = 'needs-help' | 'behind' | 'first-day' | 'on-track' | 'completed'

export const statusLabels: Record<Status, string> = {
  'needs-help': 'Потрібна допомога',
  behind: 'Відстає',
  'first-day': 'Перший день',
  'on-track': 'За планом',
  completed: 'Завершено',
}

/** Етапи для стандартних 30 днів. Для іншого терміну межі масштабуються. */
const standardDays = 30
const standardStages = [
  { name: 'Знайомство', lastDay: 3 },
  { name: 'Навчання', lastDay: 7 },
  { name: 'Практика', lastDay: 14 },
  { name: 'Самостійна робота', lastDay: 30 },
]
export const stageNames = standardStages.map((stage) => stage.name)

/** Відставання від плану у відсоткових пунктах, після якого потрібна увага. */
const lagLimit = 10

const today = todayDate()

export const newcomers: Newcomer[] = [
  {
    id: 'solomiia-hnatiuk', name: 'Соломія Гнатюк', position: 'Бухгалтерка', mentor: 'Ірина Мельник',
    startDate: today, finishDate: addDays(today, 59), progress: 0, overdueTasks: 0,
  },
  {
    id: 'andrii-lysenko', name: 'Андрій Лисенко', position: 'Frontend-розробник', mentor: 'Тарас Бондар',
    startDate: addDays(today, -12), finishDate: addDays(today, 17), progress: 40, overdueTasks: 0,
  },
  {
    id: 'denys-kravets', name: 'Денис Кравець', position: 'Продуктовий дизайнер', mentor: 'Олена Шевчук',
    startDate: addDays(today, -18), finishDate: addDays(today, 11), progress: 45, overdueTasks: 3,
  },
  {
    id: 'yuliia-romaniuk', name: 'Юлія Романюк', position: 'Спеціалістка підтримки', mentor: 'Марко Ткач',
    startDate: addDays(today, -24), finishDate: addDays(today, -4), progress: 100, overdueTasks: 0,
  },
  {
    id: 'mariia-kovalenko', name: 'Марія Коваленко', position: 'Менеджерка з продажу', mentor: 'Олег Савчук',
    startDate: addDays(today, -18), finishDate: addDays(today, 26), progress: 22, overdueTasks: 1, needsMentorHelp: true,
  },
]

export function totalDays(person: Newcomer) {
  return daysBetween(person.startDate, person.finishDate) + 1
}

/** День адаптації: 1 у дату старту, не більше за тривалість. */
export function currentDay(person: Newcomer, date: string) {
  return Math.min(Math.max(daysBetween(person.startDate, date) + 1, 1), totalDays(person))
}

/** Скільки повних днів минуло до сьогоднішнього ранку. */
export function elapsedDays(person: Newcomer, date: string) {
  return Math.min(Math.max(daysBetween(person.startDate, date), 0), totalDays(person))
}

export function plannedProgress(person: Newcomer, date: string) {
  return Math.round((elapsedDays(person, date) / totalDays(person)) * 100)
}

/** Від'ємне значення означає, що термін уже минув. */
export function daysLeft(person: Newcomer, date: string) {
  return daysBetween(date, person.finishDate)
}

export function stagesFor(person: Newcomer): Stage[] {
  const total = totalDays(person)
  let previous = 0
  return standardStages.map(({ name, lastDay }) => {
    const firstDay = previous + 1
    previous = Math.max(firstDay, Math.round((lastDay * total) / standardDays))
    return { name, firstDay, lastDay: previous }
  })
}

export function currentStage(person: Newcomer, date: string) {
  const day = currentDay(person, date)
  const stages = stagesFor(person)
  return stages.find((stage) => day <= stage.lastDay) ?? stages[stages.length - 1]
}

export function statusOf(person: Newcomer, date: string): Status {
  if (person.progress >= 100) return 'completed'
  if (person.needsMentorHelp) return 'needs-help'
  const lag = plannedProgress(person, date) - person.progress
  if (person.overdueTasks > 0 || lag >= lagLimit || daysLeft(person, date) < 0) return 'behind'
  return daysBetween(person.startDate, date) <= 0 ? 'first-day' : 'on-track'
}

export function needsAttention(status: Status) {
  return status === 'needs-help' || status === 'behind'
}

const statusOrder: Status[] = ['needs-help', 'behind', 'first-day', 'on-track', 'completed']

/** Спершу ті, кому потрібна увага, далі за найближчим фінішем. */
export function sortByUrgency(people: Newcomer[], date: string) {
  return [...people].sort((a, b) => (
    statusOrder.indexOf(statusOf(a, date)) - statusOrder.indexOf(statusOf(b, date)) ||
    a.finishDate.localeCompare(b.finishDate)
  ))
}
