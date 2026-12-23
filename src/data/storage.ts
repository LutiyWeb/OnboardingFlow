import { isDate } from './dates'
import type { Newcomer, StageRecord } from './newcomers'
import { positionPlans } from './plans'
import type { PositionId, StageTemplate } from './plans'

const storageKey = 'onboardflow:newcomers:v1'

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isTestResult(value: unknown) {
  return isObject(value) && Number.isInteger(value.correct) && Number.isInteger(value.total) &&
    (value.correct as number) >= 0 && (value.correct as number) <= (value.total as number) &&
    typeof value.mistakes === 'string'
}

function isNotice(value: unknown) {
  return isObject(value) && typeof value.to === 'string' && typeof value.text === 'string' &&
    typeof value.at === 'string' && /T\d{2}:\d{2}/.test(value.at) && isDate(value.at.slice(0, 10))
}

function isStageRecord(value: unknown, template: StageTemplate): value is StageRecord {
  if (!isObject(value) || !isObject(value.feedback) || !Array.isArray(value.doneItems)) return false
  const { doneItems, feedback } = value
  return value.stageId === template.id && typeof value.responsible === 'string' &&
    (value.completedOn === null || isDate(value.completedOn)) &&
    new Set(doneItems).size === doneItems.length &&
    doneItems.every((id) => template.items.some((item) => item.id === id)) &&
    typeof feedback.clear === 'string' && typeof feedback.unclear === 'string' &&
    (value.test === null || isTestResult(value.test)) &&
    (value.notice === undefined || isNotice(value.notice))
}

function isNewcomer(value: unknown): value is Newcomer {
  if (!isObject(value) || typeof value.id !== 'string' || typeof value.name !== 'string') return false
  if (typeof value.position !== 'string' || !Object.hasOwn(positionPlans, value.position)) return false
  if (value.watchedBy !== undefined && typeof value.watchedBy !== 'string') return false
  if (!isDate(value.startDate) || !Array.isArray(value.stages)) return false
  const templates = positionPlans[value.position as PositionId].stages
  if (value.stages.length !== templates.length) return false
  if (!value.stages.every((record, index) => isStageRecord(record, templates[index]))) return false

  // Етапи завершуються по черзі, а дати не йдуть назад.
  let previous: string | null = value.startDate
  for (const { completedOn } of value.stages as StageRecord[]) {
    if (completedOn !== null && (previous === null || completedOn < previous)) return false
    previous = completedOn
  }
  return true
}

/** У записах, збережених до появи тестів, результату немає: такі етапи показуємо без нього. */
function addMissingTests(value: unknown) {
  if (!Array.isArray(value)) return value
  return value.map((person: unknown) => isObject(person) && Array.isArray(person.stages)
    ? { ...person, stages: person.stages.map((record: unknown) => isObject(record) ? { test: null, ...record } : record) }
    : person)
}

/** null — змін ще не було, 'broken' — дані є, але прочитати їх не можна. */
export function readNewcomers(): Newcomer[] | null | 'broken' {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw === null) return null
    const value: unknown = addMissingTests(JSON.parse(raw))
    const valid = Array.isArray(value) && value.length > 0 && value.every(isNewcomer) &&
      new Set(value.map((person) => person.id)).size === value.length
    return valid ? value : 'broken'
  } catch {
    return 'broken'
  }
}

export function writeNewcomers(newcomers: Newcomer[]) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(newcomers))
    return true
  } catch {
    return false
  }
}
