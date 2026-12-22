import { addDays } from './dates'

/** Питання новачка, яке дійшло до керівника: ментор передав його сам або не відповів за день. */
export type NewcomerRequest = {
  id: string
  newcomerId: string
  text: string
  createdOn: string
  mentor: string
  reason: 'forwarded' | 'no-answer'
}

export function createDemoRequests(today: string): NewcomerRequest[] {
  const day = (offset: number) => addDays(today, offset)
  return [
    {
      id: 'mail-access', newcomerId: 'mariia-kovalenko', createdOn: day(-3), mentor: 'Ірина Мельник', reason: 'no-answer',
      text: 'Досі немає доступу до пошти й календаря. До кого звернутися?',
    },
    {
      id: 'design-review', newcomerId: 'denys-kravets', createdOn: day(-2), mentor: 'Олена Шевчук', reason: 'no-answer',
      text: 'Дизайн-рев’ю двічі перенесли. Можна показати макет письмово?',
    },
    {
      id: 'payment-task', newcomerId: 'andrii-lysenko', createdOn: day(-1), mentor: 'Тарас Бондар', reason: 'forwarded',
      text: 'Можна взяти задачу з модуля оплати замість запланованої?',
    },
    {
      id: 'test-devices', newcomerId: 'solomiia-hnatiuk', createdOn: today, mentor: 'Назар Поліщук', reason: 'forwarded',
      text: 'Для тестування потрібен другий телефон. Хто погоджує покупку?',
    },
    {
      id: 'evening-shifts', newcomerId: 'yuliia-romaniuk', createdOn: day(-6), mentor: 'Лілія Кравчук', reason: 'forwarded',
      text: 'Чи можна після адаптації працювати у вечірні зміни?',
    },
  ]
}
