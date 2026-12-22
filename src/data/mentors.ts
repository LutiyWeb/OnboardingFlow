import type { PositionId } from './plans'

/** Хто зазвичай веде етапи позиції, у порядку етапів плану. Перший етап спільний для всіх. */
export const defaultMentors: Record<PositionId, string[]> = {
  qa: ['Ірина Мельник', 'Назар Поліщук', 'Назар Поліщук', 'Оксана Дяченко'],
  frontend: ['Ірина Мельник', 'Тарас Бондар', 'Тарас Бондар', 'Вікторія Гончар'],
  designer: ['Ірина Мельник', 'Олена Шевчук', 'Олена Шевчук', 'Марко Ткач'],
  sales: ['Ірина Мельник', 'Олег Савчук', 'Олег Савчук', 'Наталія Руденко'],
  support: ['Ірина Мельник', 'Марко Ткач', 'Марко Ткач', 'Лілія Кравчук'],
}

export const mentors = [...new Set(Object.values(defaultMentors).flat())].sort((a, b) => a.localeCompare(b, 'uk'))
