import { addDays } from './dates'
import type { PositionId } from './plans'

export type Feedback = { clear: string; unclear: string }

export type StageRecord = {
  /** Відповідає id етапу в плані позиції, порядок той самий. */
  stageId: string
  responsible: string
  completedOn: string | null
  doneItems: string[]
  feedback: Feedback
}

/** Зберігаємо лише факти. Фініш, прогрес, затримку й статус рахує progress.ts. */
export type Newcomer = {
  id: string
  name: string
  position: PositionId
  startDate: string
  stages: StageRecord[]
}

const noFeedback: Feedback = { clear: '', unclear: '' }

function stage(stageId: string, responsible: string, facts: Partial<StageRecord> = {}): StageRecord {
  return { stageId, responsible, completedOn: null, doneItems: [], feedback: noFeedback, ...facts }
}

const companyItems = ['team', 'access', 'handbook', 'security', 'time-off']

/** Демо-дані. Дати відлічуються від сьогодні, тому приклади не застарівають. */
export function createDemoNewcomers(today: string): Newcomer[] {
  const day = (offset: number) => addDays(today, offset)
  return [
    {
      id: 'solomiia-hnatiuk', name: 'Соломія Гнатюк', position: 'qa', startDate: today,
      stages: [
        stage('company', 'Ірина Мельник'),
        stage('product', 'Назар Поліщук'),
        stage('manual', 'Назар Поліщук'),
        stage('release', 'Оксана Дяченко'),
      ],
    },
    {
      id: 'andrii-lysenko', name: 'Андрій Лисенко', position: 'frontend', startDate: day(-13),
      stages: [
        stage('company', 'Ірина Мельник', {
          completedOn: day(-9), doneItems: companyItems,
          feedback: { clear: 'Структура команд і до кого з чим звертатися.', unclear: '' },
        }),
        stage('setup', 'Тарас Бондар', {
          completedOn: day(-3), doneItems: ['local-run', 'code-tour', 'code-style', 'git-flow'],
        }),
        stage('first-tasks', 'Тарас Бондар', { doneItems: ['small-fix'] }),
        stage('feature', 'Вікторія Гончар'),
      ],
    },
    {
      id: 'denys-kravets', name: 'Денис Кравець', position: 'designer', startDate: day(-22),
      stages: [
        stage('company', 'Ірина Мельник', { completedOn: day(-18), doneItems: companyItems }),
        stage('users', 'Олена Шевчук', {
          completedOn: day(-11), doneItems: ['interviews', 'ui-audit', 'design-system', 'personas'],
          feedback: {
            clear: 'Хто наші користувачі та з чого складається дизайн-система.',
            unclear: 'Коли можна створювати новий компонент, а коли треба брати наявний.',
          },
        }),
        stage('mockups', 'Олена Шевчук', { doneItems: ['screen', 'handoff-guide'] }),
        stage('own-flow', 'Марко Ткач'),
      ],
    },
    {
      id: 'mariia-kovalenko', name: 'Марія Коваленко', position: 'sales', startDate: day(-8),
      stages: [
        stage('company', 'Ірина Мельник', { doneItems: ['team', 'handbook'] }),
        stage('product', 'Олег Савчук'),
        stage('paired-calls', 'Олег Савчук'),
        stage('own-clients', 'Наталія Руденко'),
      ],
    },
    {
      id: 'yuliia-romaniuk', name: 'Юлія Романюк', position: 'support', startDate: day(-24),
      stages: [
        stage('company', 'Ірина Мельник', { completedOn: day(-20), doneItems: companyItems }),
        stage('tools', 'Марко Ткач', {
          completedOn: day(-14), doneItems: ['ticket-tour', 'top-questions', 'tone'],
          feedback: { clear: 'Як працює система звернень.', unclear: '' },
        }),
        stage('answers', 'Марко Ткач', {
          completedOn: day(-9), doneItems: ['drafts', 'escalation', 'escalation-guide'],
        }),
        stage('shift', 'Лілія Кравчук', {
          completedOn: day(-4), doneItems: ['own-shift', 'shift-review', 'shift-handover'],
          feedback: { clear: 'Можу вести зміну самостійно й знаю, коли кликати на допомогу.', unclear: '' },
        }),
      ],
    },
  ]
}
