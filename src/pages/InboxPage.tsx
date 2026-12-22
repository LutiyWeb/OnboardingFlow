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
    if (cardId) document.getElementById(cardId)?.scrollIntoView({ block: 'center' })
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
