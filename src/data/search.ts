import type { Newcomer } from './newcomers'
import { positionPlans } from './plans'

/** Частини імені, що збіглися із запитом: [початок, кінець). */
export type MatchRange = [number, number]
export type SearchResult<Row> = { row: Row; ranges: MatchRange[] }

// Довжина тексту не змінюється, тому місця збігів підходять і для оригіналу.
const normalize = (text: string) => text.toLocaleLowerCase('uk').replace(/[’ʼ`´‘′]/g, "'")

const isWordStart = (text: string, index: number) => index === 0 || !/[\p{L}\p{N}']/u.test(text[index - 1])

/** Місце слова запиту в тексті. Початок слова важливіший за середину. */
function locate(text: string, word: string) {
  const first = text.indexOf(word)
  for (let index = first; index !== -1; index = text.indexOf(word, index + 1)) {
    if (isWordStart(text, index)) return { index, atStart: true }
  }
  return first === -1 ? null : { index: first, atStart: false }
}

function match(person: Newcomer, words: string[]) {
  const name = normalize(person.name)
  const position = normalize(positionPlans[person.position].title)
  const inName = words.map((word) => locate(name, word))
  if (!words.every((word, index) => inName[index] || position.includes(word))) return null

  const rank = inName.every((place) => place?.atStart) ? 0 : inName.every(Boolean) ? 1 : 2
  const ranges = inName.flatMap((place, index): MatchRange[] => place ? [[place.index, place.index + words[index].length]] : [])
  return { rank, ranges }
}

/**
 * Шукає за іменем, прізвищем і позицією: слова в будь-якому порядку, регістр, зайві пробіли й вигляд апострофа не важливі.
 * Спершу збіги з початку імені чи прізвища, потім усередині імені, далі за позицією. Усередині групи порядок списку.
 */
export function searchNewcomers<Row extends { person: Newcomer }>(rows: Row[], query: string): SearchResult<Row>[] {
  const words = normalize(query).split(/\s+/).filter(Boolean)
  if (words.length === 0) return []
  return rows
    .flatMap((row) => {
      const found = match(row.person, words)
      return found ? [{ row, ...found }] : []
    })
    .sort((a, b) => a.rank - b.rank)
    .map(({ row, ranges }) => ({ row, ranges }))
}
