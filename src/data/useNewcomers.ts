import { useState } from 'react'
import { todayDate } from './dates'
import { createDemoNewcomers } from './newcomers'
import type { Newcomer } from './newcomers'
import { readNewcomers, writeNewcomers } from './storage'

const brokenMessage = 'Збережені дані пошкоджено, тому показано демо-дані. Перша зміна замінить пошкоджений запис.'
const writeMessage = 'Не вдалося зберегти зміни в цьому браузері. Після перезавантаження вони зникнуть.'

export function useNewcomers() {
  const [state, setState] = useState(() => {
    const saved = readNewcomers()
    return Array.isArray(saved)
      ? { newcomers: saved, problem: '' }
      : { newcomers: createDemoNewcomers(todayDate()), problem: saved === 'broken' ? brokenMessage : '' }
  })

  /** Перша ж зміна зберігає весь список із конкретними датами. */
  function update(id: string, change: (person: Newcomer) => Newcomer) {
    const newcomers = state.newcomers.map((person) => person.id === id ? change(person) : person)
    setState({ newcomers, problem: writeNewcomers(newcomers) ? '' : writeMessage })
  }

  return { ...state, update }
}
