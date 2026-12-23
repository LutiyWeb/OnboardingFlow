import { addDays } from './dates'
import type { Newcomer } from './newcomers'
import { positionPlans } from './plans'
import type { PositionId } from './plans'

/** Хто завершив раніше: скільки днів тому й скільки днів тривав кожен етап. */
const finished: { name: string; position: PositionId; daysAgo: number; stageDays: number[] }[] = [
  { name: 'Катерина Бойко', position: 'designer', daysAgo: 1, stageDays: [7, 7, 8, 8] },
  { name: 'Софія Левченко', position: 'support', daysAgo: 2, stageDays: [8, 5, 6, 5] },
  { name: 'Максим Гриценко', position: 'frontend', daysAgo: 5, stageDays: [8, 6, 9, 10] },
  { name: 'Ірина Паламарчук', position: 'support', daysAgo: 8, stageDays: [7, 5, 6, 5] },
  { name: 'Богдан Коваль', position: 'support', daysAgo: 9, stageDays: [6, 5, 6, 4] },
  { name: 'Дарина Мороз', position: 'qa', daysAgo: 12, stageDays: [7, 7, 9, 9] },
  { name: 'Олексій Ткаченко', position: 'sales', daysAgo: 20, stageDays: [5, 8, 12, 19] },
  { name: 'Роман Сидоренко', position: 'frontend', daysAgo: 33, stageDays: [9, 8, 12, 11] },
  { name: 'Аліна Павленко', position: 'support', daysAgo: 38, stageDays: [7, 6, 8, 6] },
  { name: 'Ілля Захарченко', position: 'designer', daysAgo: 45, stageDays: [8, 9, 10, 11] },
  { name: 'Вероніка Кузьменко', position: 'qa', daysAgo: 54, stageDays: [5, 7, 9, 9] },
]

/**
 * Демо-історія для аналітики: у списку співробітників цих людей немає.
 * Дати відлічуються від сьогодні, як і в решти демо-даних.
 */
export function createDemoArchive(today: string): Newcomer[] {
  return finished.map(({ name, position, daysAgo, stageDays }, index) => {
    const totalDays = stageDays.reduce((sum, days) => sum + days, 0)
    const startDate = addDays(today, 1 - daysAgo - totalDays)
    let passedDays = 0
    const stages = positionPlans[position].stages.map(({ id, items }, stageIndex) => {
      passedDays += stageDays[stageIndex]
      return {
        stageId: id, responsible: '', completedOn: addDays(startDate, passedDays - 1),
        doneItems: items.map((item) => item.id), feedback: { clear: '', unclear: '' }, test: null,
      }
    })
    return { id: `archive-${index}`, name, position, startDate, stages }
  })
}
