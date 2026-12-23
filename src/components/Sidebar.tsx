import { useInbox } from '../data/useInbox'
import { demoUser } from '../session'
import type { Page } from '../usePage'
import Brand from './Brand'
import Icon from './Icon'
import type { IconName } from './Icon'

const pages: { id: Page; title: string; short?: string; icon: IconName }[] = [
  { id: 'overview', title: 'Огляд', icon: 'overview' },
  { id: 'inbox', title: 'Чекають рішення', short: 'Рішення', icon: 'inbox' },
  { id: 'employees', title: 'Співробітники', icon: 'people' },
  { id: 'calendar', title: 'Календар', icon: 'calendar' },
]

/** На комп’ютері меню збоку, його можна згорнути до іконок. На телефоні розділи стоять унизу екрана. */
export default function Sidebar({ page, collapsed, onToggle, onExit }: {
  page: Page; collapsed: boolean; onToggle: () => void; onExit: () => void
}) {
  const newCount = useInbox().fresh.length
  const toggleTitle = collapsed ? 'Розгорнути меню' : 'Згорнути меню'

  return (
    <aside className="sidebar">
      <Brand />
      <button type="button" className="sidebar__toggle" aria-label={toggleTitle} aria-expanded={!collapsed} onClick={onToggle}>
        <Icon name="chevron" size={14} /><span className="sidebar__tip" aria-hidden="true">{toggleTitle}</span>
      </button>
      <nav className="sidebar__nav" aria-label="Головне меню">
        {pages.map(({ id, title, short, icon }) => (
          <a key={id} href={`#${id}`} className={'nav-item' + (id === page ? ' is-active' : '')}
            aria-current={id === page ? 'page' : undefined}>
            <Icon name={icon} size={16} /><span className={'nav-item__label' + (short ? ' has-short' : '')}>{title}</span>
            {short && <span className="nav-item__short" aria-hidden="true">{short}</span>}
            {id === 'inbox' && newCount > 0 && <span className="nav-item__count"><span className="sr-only">Нових: </span>{newCount}</span>}
          </a>
        ))}
      </nav>
      <div className="sidebar__footer">
        <div className="identity">
          <div><strong>{demoUser.name}</strong><small>{demoUser.email}</small></div>
        </div>
        <button type="button" className="nav-item sidebar__exit" onClick={onExit}>
          <Icon name="logout" size={16} /><span className="nav-item__label">Вийти</span>
        </button>
      </div>
    </aside>
  )
}
