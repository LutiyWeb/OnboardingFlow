import { addDays } from './dates'
import { positionPlans } from './plans'
import type { PositionId } from './plans'

export type Feedback = { clear: string; unclear: string }

/** Результат тесту: теми з помилками записані вільним текстом. */
export type TestResult = { correct: number; total: number; mistakes: string }

/** Повідомлення відповідальному. at — місцевий час 'YYYY-MM-DDTHH:mm:ss'. */
export type Notice = { to: string; at: string; text: string }

export type StageRecord = {
  /** Відповідає id етапу в плані позиції, порядок той самий. */
  stageId: string
  responsible: string
  completedOn: string | null
  doneItems: string[]
  feedback: Feedback
  /** null, доки етап не завершено. У записах, збережених раніше, результату теж немає. */
  test: TestResult | null
  /** Останнє повідомлення про етап. Якщо його ще не надсилали, поля немає. */
  notice?: Notice
}

/** Зберігаємо лише факти. Фініш, прогрес, затримку й статус рахує progress.ts. */
export type Newcomer = {
  id: string
  name: string
  position: PositionId
  startDate: string
  stages: StageRecord[]
  /** Ім’я керівника, який відстежує співробітника. Правила у watch.ts. */
  watchedBy?: string
}

const noFeedback: Feedback = { clear: '', unclear: '' }

function stage(stageId: string, responsible: string, facts: Partial<StageRecord> = {}): StageRecord {
  return { stageId, responsible, completedOn: null, doneItems: [], feedback: noFeedback, test: null, ...facts }
}

/** Новачок з усіма етапами плану своєї позиції. */
export function createNewcomer({ name, position, startDate, responsible }: {
  name: string; position: PositionId; startDate: string; responsible: string[]
}): Newcomer {
  return {
    id: crypto.randomUUID(), name: name.trim(), position, startDate,
    stages: positionPlans[position].stages.map(({ id }, index) => stage(id, responsible[index]?.trim() ?? '')),
  }
}

const result = (correct: number, mistakes = ''): TestResult => ({ correct, total: 10, mistakes })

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
          completedOn: day(-9), doneItems: companyItems, test: result(9, 'Порядок відпусток'),
          feedback: { clear: 'Структура команд і до кого з чим звертатися.', unclear: '' },
        }),
        stage('setup', 'Тарас Бондар', {
          completedOn: day(-3), doneItems: ['local-run', 'code-tour', 'code-style', 'git-flow'],
          test: result(8, 'Правила роботи з гілками'),
        }),
        stage('first-tasks', 'Тарас Бондар', { doneItems: ['small-fix'] }),
        stage('feature', 'Вікторія Гончар'),
      ],
    },
    {
      id: 'denys-kravets', name: 'Денис Кравець', position: 'designer', startDate: day(-22),
      stages: [
        stage('company', 'Ірина Мельник', { completedOn: day(-18), doneItems: companyItems, test: result(8, 'Інформаційна безпека') }),
        stage('users', 'Олена Шевчук', {
          completedOn: day(-11), doneItems: ['interviews', 'ui-audit', 'design-system', 'personas'],
          test: result(5, 'Коли створювати новий компонент, варіанти наявних компонентів'),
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
        stage('company', 'Ірина Мельник', { completedOn: day(-20), doneItems: companyItems, test: result(10) }),
        stage('tools', 'Марко Ткач', {
          completedOn: day(-14), doneItems: ['ticket-tour', 'top-questions', 'tone'],
          test: result(8, 'Стиль спілкування з клієнтами'),
          feedback: { clear: 'Як працює система звернень.', unclear: '' },
        }),
        stage('answers', 'Марко Ткач', {
          completedOn: day(-9), doneItems: ['drafts', 'escalation', 'escalation-guide'],
          test: result(7, 'Правила ескалації'),
        }),
        stage('shift', 'Лілія Кравчук', {
          completedOn: day(-4), doneItems: ['own-shift', 'shift-review', 'shift-handover'],
          test: result(9, 'Передача зміни'),
          feedback: { clear: 'Можу вести зміну самостійно й знаю, коли кликати на допомогу.', unclear: '' },
        }),
      ],
    },
  ]
}
