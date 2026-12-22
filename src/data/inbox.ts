import { addDays, daysBetween, formatDays, isDate } from './dates'
import type { Newcomer } from './newcomers'
import { viewOf, weakResults } from './progress'
import { createDemoRequests } from './requests'
import type { NewcomerRequest } from './requests'

/*
 * «Чекають рішення»: лише те, що потребує керівника.
 * Картки про затримку й слабкі тести рахуються з етапів, запити новачків зберігаються як факти.
 * Для взятої картки зберігаємо її копію, щоб рішення не зникло, коли етап завершать.
 */

export type InboxCard = {
  id: string
  kind: 'delay' | 'request' | 'test'
  newcomerId: string
  name: string
  text: string
  /** Чому картка в керівника. */
  reason: string
  /** Відколи чекає на рішення. */
  since: string
}

export type InboxDecision =
  | { card: InboxCard; state: 'working'; dueOn: string }
  | { card: InboxCard; state: 'done'; doneOn: string; resolution: string }

export type InboxState = { requests: NewcomerRequest[]; decisions: InboxDecision[] }

export function createDemoInbox(newcomers: Newcomer[], today: string): InboxState {
  const requests = createDemoRequests(today)
  const cards = requestCards(requests, newcomers)
  const decisions: InboxDecision[] = []
  const working = cards.find(({ id }) => id === 'request:payment-task')
  const done = cards.find(({ id }) => id === 'request:evening-shifts')
  if (working) decisions.push({ card: working, state: 'working', dueOn: addDays(today, 1) })
  if (done) decisions.push({ card: done, state: 'done', doneOn: addDays(today, -4), resolution: 'Так, з першого тижня січня' })
  return { requests, decisions }
}

function requestCards(requests: NewcomerRequest[], newcomers: Newcomer[]) {
  return requests.flatMap((request): InboxCard[] => {
    const person = newcomers.find(({ id }) => id === request.newcomerId)
    return person ? [{
      id: `request:${request.id}`, kind: 'request', newcomerId: person.id, name: person.name, text: request.text,
      reason: request.reason === 'forwarded' ? `Від ментора: ${request.mentor}` : `Немає відповіді ментора: ${request.mentor}`,
      since: request.createdOn,
    }] : []
  })
}

function delayCards(newcomers: Newcomer[], today: string) {
  return newcomers.flatMap((person): InboxCard[] => {
    const { current, delay } = viewOf(person, today)
    return current && delay > 0 ? [{
      id: `delay:${person.id}:${current.id}`, kind: 'delay', newcomerId: person.id, name: person.name,
      text: `Етап «${current.title}»`,
      reason: `Відповідальний: ${current.record.responsible}`,
      since: addDays(today, -delay),
    }] : []
  })
}

function testCards(newcomers: Newcomer[], today: string) {
  return weakResults(newcomers, today).map(({ person, stage, result }): InboxCard => ({
    id: `test:${person.id}:${stage.id}`, kind: 'test', newcomerId: person.id, name: person.name,
    text: `Етап «${stage.title}»: ${result.correct} з ${result.total} правильних`,
    reason: result.mistakes ? `Помилки: ${result.mistakes}` : `Відповідальний: ${stage.record.responsible}`,
    since: stage.record.completedOn ?? today,
  }))
}

/** Нові картки, найстаріші зверху. */
export function newCards(state: InboxState, newcomers: Newcomer[], today: string) {
  const decided = new Set(state.decisions.map(({ card }) => card.id))
  return [...requestCards(state.requests, newcomers), ...delayCards(newcomers, today), ...testCards(newcomers, today)]
    .filter(({ id }) => !decided.has(id))
    .sort((a, b) => a.since.localeCompare(b.since))
}

export function waitText(card: InboxCard, today: string) {
  const days = daysBetween(card.since, today)
  return days <= 0 ? 'Сьогодні' : `Чекає ${formatDays(days)}`
}

const withoutCard = (state: InboxState, id: string) => state.decisions.filter(({ card }) => card.id !== id)

export function takeCard(state: InboxState, card: InboxCard, dueOn: string): InboxState {
  return { ...state, decisions: [...withoutCard(state, card.id), { card, state: 'working', dueOn }] }
}

/** Повертає картку до нових: рішення про неї знімається. */
export function releaseCard(state: InboxState, card: InboxCard): InboxState {
  return { ...state, decisions: withoutCard(state, card.id) }
}

export function resolveCard(state: InboxState, card: InboxCard, resolution: string, doneOn: string): InboxState {
  return { ...state, decisions: [{ card, state: 'done', doneOn, resolution }, ...withoutCard(state, card.id)] }
}

const storageKey = 'onboardflow:inbox:v1'

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null
const areStrings = (value: Record<string, unknown>, keys: string[]) => keys.every((key) => typeof value[key] === 'string')

function isDecision(value: unknown): value is InboxDecision {
  if (!isObject(value) || !isObject(value.card)) return false
  if (!areStrings(value.card, ['id', 'kind', 'newcomerId', 'name', 'text', 'reason']) || !isDate(value.card.since)) return false
  return value.state === 'working' ? isDate(value.dueOn)
    : value.state === 'done' && isDate(value.doneOn) && typeof value.resolution === 'string'
}

function isRequest(value: unknown): value is NewcomerRequest {
  return isObject(value) && areStrings(value, ['id', 'newcomerId', 'text', 'mentor', 'reason']) && isDate(value.createdOn)
}

/** null — змін ще не було або запис пошкоджено, тоді показуємо демо-дані. */
export function readInbox(): InboxState | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return isObject(value) && Array.isArray(value.requests) && value.requests.every(isRequest) &&
      Array.isArray(value.decisions) && value.decisions.every(isDecision)
      ? { requests: value.requests, decisions: value.decisions } : null
  } catch {
    return null
  }
}

export function writeInbox(state: InboxState) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}
