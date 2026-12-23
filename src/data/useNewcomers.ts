import { createContext, useContext, useState } from 'react'
import { todayDate } from './dates'
import { createDemoNewcomers } from './newcomers'
import type { Newcomer } from './newcomers'
import { readNewcomers, writeNewcomers } from './storage'
import { useSaveCheck } from './useSaveCheck'

const brokenMessage = 'Збережені дані пошкоджено, тому показано демо-дані. Перша зміна замінить пошкоджений запис.'

/** Стан живе в AppDataProvider: один список на всі екрани й лічильник у меню. */
export function useNewcomersState() {
  const checkSave = useSaveCheck()
  const [state, setState] = useState(() => {
    const saved = readNewcomers()
    return Array.isArray(saved)
      ? { newcomers: saved, problem: '' }
      : { newcomers: createDemoNewcomers(todayDate()), problem: saved === 'broken' ? brokenMessage : '' }
  })

  /** Перша ж зміна зберігає весь список із конкретними датами. Повертає, чи вдався запис: про невдалий повідомляє сама. */
  function save(newcomers: Newcomer[]) {
    setState({ newcomers, problem: '' })
    return checkSave(writeNewcomers(newcomers))
  }

  const update = (id: string, change: (person: Newcomer) => Newcomer) =>
    save(state.newcomers.map((person) => person.id === id ? change(person) : person))
  const add = (person: Newcomer) => save([...state.newcomers, person])

  return { ...state, update, add }
}

export const NewcomersContext = createContext<ReturnType<typeof useNewcomersState> | null>(null)

export function useNewcomers() {
  const value = useContext(NewcomersContext)
  if (!value) throw new Error('useNewcomers потребує AppDataProvider')
  return value
}
