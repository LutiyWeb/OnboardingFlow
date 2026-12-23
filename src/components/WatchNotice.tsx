import { useEffect, useRef, useState } from 'react'
import { todayDate } from '../data/dates'
import { useNewcomers } from '../data/useNewcomers'
import { watchedDelays } from '../data/watch'
import { useToast } from '../toast'
import { watchedHref } from '../usePage'
import OpenedNewcomer from './OpenedNewcomer'

/** Один раз після входу нагадує про затримки тих, кого відстежують. */
export default function WatchNotice({ justEntered }: { justEntered: boolean }) {
  const { newcomers } = useNewcomers()
  const toast = useToast()
  const [openId, setOpenId] = useState<string | null>(null)
  const checked = useRef(false)

  useEffect(() => {
    if (checked.current) return
    checked.current = true
    const delays = justEntered && watchedDelays(newcomers, todayDate())
    if (!delays) return
    const { id, title, text } = delays
    toast.show({
      type: 'info', title, text,
      action: { label: 'Відкрити', onClick: () => { if (id) setOpenId(id); else location.hash = watchedHref } },
    })
  }, [newcomers, justEntered, toast])

  return <OpenedNewcomer id={openId} onClose={() => setOpenId(null)} />
}
