export type PlanItem = { id: string; kind: 'process' | 'document'; title: string }
/** Тест наприкінці етапу. */
export type StageTest = { total: number; passing: number }
export type StageTemplate = { id: string; title: string; days: number; test: StageTest; items: PlanItem[] }
export type PositionId = 'qa' | 'frontend' | 'designer' | 'sales' | 'support'
export type PositionPlan = { title: string; stages: StageTemplate[] }

const process = (id: string, title: string): PlanItem => ({ id, kind: 'process', title })
const document = (id: string, title: string): PlanItem => ({ id, kind: 'document', title })

const stageTest: StageTest = { total: 10, passing: 7 }

/** Перший етап однаковий для всіх позицій. */
const companyStage: StageTemplate = {
  id: 'company', title: 'Знайомство з компанією', days: 5, test: stageTest,
  items: [
    process('team', 'Зустріч із командою та керівником'),
    process('access', 'Доступи до пошти, чату й календаря'),
    document('handbook', 'Довідник співробітника'),
    document('security', 'Правила інформаційної безпеки'),
    document('time-off', 'Порядок відпусток і лікарняних'),
  ],
}

/** Терміни етапів орієнтовні, у календарних днях. Термін позиції дорівнює їхній сумі. */
export const positionPlans: Record<PositionId, PositionPlan> = {
  qa: {
    title: 'QA-інженер',
    stages: [
      companyStage,
      {
        id: 'product', title: 'Продукт і процес тестування', days: 7, test: stageTest,
        items: [
          process('user-paths', 'Пройти основні сценарії як користувач'),
          process('bug-flow', 'Шлях бага від знахідки до закриття'),
          document('test-strategy', 'Стратегія тестування'),
          document('bug-template', 'Шаблон баг-репорту'),
        ],
      },
      {
        id: 'manual', title: 'Ручне тестування з наставником', days: 9, test: stageTest,
        items: [
          process('regression', 'Регресія одного модуля в парі'),
          process('first-bugs', 'Перші самостійні баг-репорти'),
          document('checklists', 'Чеклісти регресії'),
        ],
      },
      {
        id: 'release', title: 'Самостійна перевірка релізу', days: 9, test: stageTest,
        items: [
          process('test-plan', 'Скласти тест-план для задачі'),
          process('release-check', 'Перевірити реліз і дати висновок'),
          document('release-criteria', 'Критерії готовності релізу'),
        ],
      },
    ],
  },
  frontend: {
    title: 'Frontend-розробник',
    stages: [
      companyStage,
      {
        id: 'setup', title: 'Середовище та кодова база', days: 6, test: stageTest,
        items: [
          process('local-run', 'Запустити проєкт локально'),
          process('code-tour', 'Огляд архітектури з техлідом'),
          document('code-style', 'Стандарти коду'),
          document('git-flow', 'Правила роботи з гілками'),
        ],
      },
      {
        id: 'first-tasks', title: 'Перші задачі з код-рев’ю', days: 9, test: stageTest,
        items: [
          process('small-fix', 'Виправити невеликий дефект'),
          process('review', 'Пройти код-рев’ю'),
          process('component', 'Додати компонент до UI-бібліотеки'),
          document('ui-guide', 'Опис UI-бібліотеки'),
          document('review-guide', 'Чекліст код-рев’ю'),
        ],
      },
      {
        id: 'feature', title: 'Власна функція до релізу', days: 10, test: stageTest,
        items: [
          process('estimate', 'Оцінити й розбити задачу'),
          process('deliver', 'Довести функцію до релізу'),
          document('release-guide', 'Інструкція з релізу'),
        ],
      },
    ],
  },
  designer: {
    title: 'Продуктовий дизайнер',
    stages: [
      companyStage,
      {
        id: 'users', title: 'Користувачі та дизайн-система', days: 7, test: stageTest,
        items: [
          process('interviews', 'Прослухати три інтерв’ю з клієнтами'),
          process('ui-audit', 'Огляд продукту з дизайн-лідом'),
          document('design-system', 'Опис дизайн-системи'),
          document('personas', 'Портрети користувачів'),
        ],
      },
      {
        id: 'mockups', title: 'Макети з дизайн-рев’ю', days: 8, test: stageTest,
        items: [
          process('screen', 'Оновити один наявний екран'),
          process('design-review', 'Показати макет на дизайн-рев’ю'),
          process('handoff', 'Передати макет розробнику'),
          document('handoff-guide', 'Правила передачі макетів'),
        ],
      },
      {
        id: 'own-flow', title: 'Самостійний сценарій', days: 10, test: stageTest,
        items: [
          process('prototype', 'Зробити прототип сценарію'),
          process('usability', 'Перевірити його на користувачах'),
          document('research-template', 'Шаблон звіту з дослідження'),
        ],
      },
    ],
  },
  sales: {
    title: 'Менеджер з продажу',
    stages: [
      companyStage,
      {
        id: 'product', title: 'Продукт і клієнти', days: 8, test: stageTest,
        items: [
          process('demo', 'Провести демо продукту для колеги'),
          process('listen-calls', 'Прослухати п’ять дзвінків команди'),
          document('price-list', 'Тарифи та умови'),
          document('client-profile', 'Портрет клієнта'),
        ],
      },
      {
        id: 'paired-calls', title: 'Дзвінки разом із наставником', days: 12, test: stageTest,
        items: [
          process('joint-calls', 'П’ять спільних дзвінків'),
          process('objections', 'Розбір заперечень'),
          document('call-script', 'Скрипт першої розмови'),
          document('contract', 'Типовий договір'),
        ],
      },
      {
        id: 'own-clients', title: 'Власні клієнти', days: 20, test: stageTest,
        items: [
          process('own-meetings', 'Провести перші самостійні зустрічі'),
          process('forecast', 'Скласти прогноз продажів'),
          document('sales-report', 'Шаблон щотижневого звіту'),
        ],
      },
    ],
  },
  support: {
    title: 'Спеціаліст підтримки',
    stages: [
      companyStage,
      {
        id: 'tools', title: 'Продукт і система звернень', days: 5, test: stageTest,
        items: [
          process('ticket-tour', 'Огляд системи звернень'),
          process('top-questions', 'Розібрати десять типових питань'),
          document('tone', 'Стиль спілкування з клієнтами'),
        ],
      },
      {
        id: 'answers', title: 'Відповіді з перевіркою', days: 6, test: stageTest,
        items: [
          process('drafts', 'Підготувати відповіді на звернення'),
          process('escalation', 'Передати складне звернення далі'),
          document('escalation-guide', 'Правила ескалації'),
        ],
      },
      {
        id: 'shift', title: 'Самостійна зміна', days: 5, test: stageTest,
        items: [
          process('own-shift', 'Відпрацювати зміну без підказок'),
          process('shift-review', 'Розібрати зміну з керівником'),
          document('shift-handover', 'Шаблон передачі зміни'),
        ],
      },
    ],
  },
}
