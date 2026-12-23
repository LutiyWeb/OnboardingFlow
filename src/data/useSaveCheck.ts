import { useCallback, useRef } from 'react'
import { useToast } from '../toast'

/** Помилка запису в браузері: одне повідомлення на весь застосунок, зникає після першого вдалого запису. */
export function useSaveCheck() {
  const toast = useToast()
  const errorId = useRef<number | null>(null)
  return useCallback((saved: boolean) => {
    if (saved && errorId.current !== null) {
      toast.dismiss(errorId.current)
      errorId.current = null
    }
    if (!saved) {
      errorId.current = toast.show({
        type: 'error', key: 'save', title: 'Не вдалося зберегти зміни', text: 'Після перезавантаження сторінки вони зникнуть',
      })
    }
    return saved
  }, [toast])
}
