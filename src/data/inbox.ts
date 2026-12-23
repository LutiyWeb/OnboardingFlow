import { demoUser } from '../session'
import { addDays, daysBetween, formatDays, isDate } from './dates'
import { addEntry, nowStamp } from './history'
import type { CardStatus, HistoryAction, HistoryEntry } from './history'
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

export const kindTitles: Record<InboxCard['kind'], string> = { delay: 'Затримка', request: 'Запит', test: 'Результат тесту' }

export type InboxDecision =
  | { card: InboxCard; state: 'working'; dueOn: string }
  | { card: InboxCard; state: 'done'; doneOn: string; resolution: string }

export type InboxState = { requests: NewcomerRequest[]; decisions: InboxDecision[]; history: HistoryEntry[] }

export function createDemoInbox(newcomers: Newcomer[], today: string): InboxState {
  const requests = createDemoRequests(today)
  const cards = requestCards(requests, newcomers)
  const decisions: InboxDecision[] = []
  const working = cards.find(({ id }) => id === 'request:payment-task')
  const done = cards.find(({ id }) => id === 'request:evening-shifts')
  if (working) decisions.push({ card: working, state: 'working', dueOn: addDays(today, 1) })
  if (done) decisions.push({ card: done, state: 'done', doneOn: addDays(today, -4), resolution: 'Так, з першого тижня січня' })
  return { requests, decisions, history: createDemoHistory(today) }
}

/** Кілька тижнів роботи різних людей. Останній запис збігається зі статусом картки. */
function createDemoHistory(today: string): HistoryEntry[] {
  const entry = (id: string, offset: number, time: string, by: string, action: HistoryAction): HistoryEntry =>
    ({ cardId: `request:${id}`, at: `${addDays(today, offset)}T${time}:00`, by, action })
  const moved = (from: CardStatus, to: CardStatus, note?: string): HistoryAction => ({ type: 'moved', from, to, note })
  const due = (from: number, to: number): HistoryAction => ({ type: 'due', from: addDays(today, from), to: addDays(today, to) })
  return [
    entry('evening-shifts', -19, '09:30', 'Наталія Руденко', moved('new', 'working')),
    entry('evening-shifts', -15, '17:10', 'Наталія Руденко', due(-14, -10)),
    entry('evening-shifts', -11, '10:05', 'Наталія Руденко', moved('working', 'new')),
    entry('evening-shifts', -8, '14:20', demoUser.name, moved('new', 'working')),
    entry('evening-shifts', -4, '11:45', demoUser.name, moved('working', 'done', 'Так, з першого тижня січня')),
    entry('payment-task', -9, '10:40', 'Вікторія Гончар', moved('new', 'working')),
    entry('payment-task', -6, '16:30', 'Вікторія Гончар', moved('working', 'new')),
    entry('payment-task', -5, '09:15', demoUser.name, moved('new', 'working')),
    entry('payment-task', -2, '13:00', demoUser.name, due(-1, 1)),
    entry('design-review', -7, '09:20', 'Марко Ткач', moved('new', 'working')),
    entry('design-review', -5, '12:10', 'Марко Ткач', due(-5, -3)),
    entry('design-review', -3, '18:00', 'Марко Ткач', moved('working', 'new')),
  ]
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
    text: `Етап «${stage.title}»: ${result.correct}\u00a0з\u00a0${result.total} правильних`,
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

function log(state: InboxState, card: InboxCard, action: HistoryAction) {
  return addEntry(state.history, { cardId: card.id, at: nowStamp(), by: demoUser.name, action })
}

export const statusOf = (state: InboxState, id: string): CardStatus =>
  state.decisions.find(({ card }) => card.id === id)?.state ?? 'new'

/** Бере картку в роботу, а для вже взятої змінює термін. */
export function takeCard(state: InboxState, card: InboxCard, dueOn: string): InboxState {
  const taken = state.decisions.find((item) => item.card.id === card.id)
  const action: HistoryAction = taken?.state === 'working'
    ? { type: 'due', from: taken.dueOn, to: dueOn }
    : { type: 'moved', from: statusOf(state, card.id), to: 'working' }
  return { ...state, history: log(state, card, action), decisions: [...withoutCard(state, card.id), { card, state: 'working', dueOn }] }
}

/** Повертає картку до нових: рішення про неї знімається. */
export function releaseCard(state: InboxState, card: InboxCard): InboxState {
  const history = log(state, card, { type: 'moved', from: statusOf(state, card.id), to: 'new' })
  return { ...state, history, decisions: withoutCard(state, card.id) }
}

export function resolveCard(state: InboxState, card: InboxCard, resolution: string, doneOn: string): InboxState {
  const history = log(state, card, { type: 'moved', from: statusOf(state, card.id), to: 'done', note: resolution })
  return { ...state, history, decisions: [{ card, state: 'done', doneOn, resolution }, ...withoutCard(state, card.id)] }
}

// v2: у записах з'явилася історія картки.
const storageKey = 'onboardflow:inbox:v2'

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

const isStatus = (value: unknown) => value === 'new' || value === 'working' || value === 'done'

function isEntry(value: unknown): value is HistoryEntry {
  if (!isObject(value) || !areStrings(value, ['cardId', 'at', 'by']) || !isObject(value.action)) return false
  const { type, from, to, note } = value.action
  return type === 'due' ? isDate(from) && isDate(to)
    : type === 'moved' && isStatus(from) && isStatus(to) && (note === undefined || typeof note === 'string')
}

/** null — змін ще не було або запис пошкоджено, тоді показуємо демо-дані. */
export function readInbox(): InboxState | null {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(storageKey) ?? 'null')
    return isObject(value) && Array.isArray(value.requests) && value.requests.every(isRequest) &&
      Array.isArray(value.decisions) && value.decisions.every(isDecision) &&
      Array.isArray(value.history) && value.history.every(isEntry)
      ? { requests: value.requests, decisions: value.decisions, history: value.history } : null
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
