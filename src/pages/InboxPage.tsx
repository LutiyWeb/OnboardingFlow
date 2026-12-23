import { useEffect, useState } from 'react'
import InboxBoard from '../components/InboxBoard'
import OpenedInboxCard from '../components/InboxPanel'
import OpenedNewcomer from '../components/OpenedNewcomer'
import PageHeader from '../components/PageHeader'
import { useInbox } from '../data/useInbox'

export default function InboxPage({ cardId }: { cardId: string | null }) {
  const { problem } = useInbox()
  const [openId, setOpenId] = useState<string | null>(null)
  const [openCardId, setOpenCardId] = useState<string | null>(null)

  // Перехід до картки з повідомлення закриває панель, інакше вона лишилася б поверх картки.
  const [shownCardId, setShownCardId] = useState(cardId)
  if (shownCardId !== cardId) {
    setShownCardId(cardId)
    setOpenId(null)
    setOpenCardId(null)
  }

  useEffect(() => {
    const card = cardId && document.getElementById(cardId)
    if (!card) return
    // Згорнута колонка спершу розкривається, до того місця для картки ще немає.
    const opening = card.closest('.board__collapse')?.getAnimations() ?? []
    if (opening.length === 0) {
      // Без return: у нових Chrome scrollIntoView повертає Promise, а React прийняв би його за функцію очищення.
      card.scrollIntoView({ block: 'center' })
      return
    }
    void Promise.allSettled(opening.map((animation) => animation.finished)).then(() => card.scrollIntoView({ block: 'center' }))
  }, [cardId])

  return (
    <>
      <PageHeader title="Чекають рішення" />
      {problem && <p className="notice" role="alert">{problem}</p>}
      <InboxBoard cardId={cardId} onOpen={setOpenId} onOpenCard={setOpenCardId} />
      <OpenedInboxCard id={openCardId} onClose={() => setOpenCardId(null)}
        onOpenNewcomer={(id) => { setOpenCardId(null); setOpenId(id) }} />
      <OpenedNewcomer id={openId} onClose={() => setOpenId(null)} />
    </>
  )
}
