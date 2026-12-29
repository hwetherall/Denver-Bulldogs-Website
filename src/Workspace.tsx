import { useEffect, useState, lazy, Suspense } from 'react'
import {
  LayoutDashboard,
  UserPlus,
  Users,
  CalendarDays,
  Handshake,
  Wallet,
  Shirt,
  Landmark,
  Archive,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
  PanelLeft,
  Search,
  Moon,
  Sun,
  Bell,
  ChevronDown,
  Menu as MenuIcon,
  X,
  ChevronRight,
  ShieldCheck,
  Goal,
  HeartHandshake,
  Globe,
} from 'lucide-react'
import { pages, useClub } from './club'
import { active, overdue, roles, when, watch } from './data'
import { Avatar, Menu, Item, Modal, Empty, Finder } from './ui'
import Dashboard, { Briefing, MetricModal } from './dashboard'
import { useFunds, FUND } from './fund/store'
const Fundraising = lazy(() => import('./fund/Fundraising'))
const Recruitment = lazy(() => import('./Recruitment'))
const Players = lazy(() => import('./Players'))
const Commercial = lazy(() => import('./Commercial'))
const Operations = lazy(() => import('./Operations'))
const Library = lazy(() => import('./Library'))
const icons = [
  LayoutDashboard,
  UserPlus,
  Users,
  Goal,
  CalendarDays,
  Handshake,
  Wallet,
  Shirt,
  Landmark,
  Archive,
  BookOpen,
  ChartNoAxesCombined,
  Settings,
  HeartHandshake,
]
const groups = ['Club Operations', 'Commercial', 'Club Administration']
function SearchModal() {
  const { s, can, go, show } = useClub()
  const [query, set] = useState('')
  const results: [string, string, () => void][] = []
  pages.forEach((label, i) => {
    if (can(i)) results.push([label, 'Page', () => go(i)])
  })
  s.members
    .filter((m) => m.status !== 'Prospect')
    .forEach((m) => results.push([m.name, 'Member', () => go(2, m.id)]))
  if (can(1))
    s.prospects.forEach((p) => results.push([p.name, 'Prospect', () => show('prospect', p.id)]))
  useFunds().calendar.forEach((e) => results.push([e.title, 'Event', () => show('event', e.id)]))
  if (can(5)) s.sponsors.forEach((x) => results.push([x.name, 'Sponsor', () => show('sponsor', x.id)]))
  if (can(8)) s.tasks.forEach((x) => results.push([x.title, 'Task', () => show('task', x.id)]))
  if (can(7)) s.products.forEach((x) => results.push([x.name, 'Merchandise', () => go(7)]))
  const matches = results
    .filter(([name, type]) => (name + ' ' + type).toLowerCase().includes(query.toLowerCase().trim()))
    .slice(0, 24)
  return (
    <Modal title="Search Bulldogs OS">
      <form
        className="search-modal"
        onSubmit={(e) => {
          e.preventDefault()
          matches[0]?.[2]()
        }}
      >
        <Finder placeholder="Search pages, people, events…" value={query} set={set} />
        <div className="rows">
          {matches.map(([name, type, fn]) => (
            <button type="button" className="row" key={name + type} onClick={fn}>
              {name}
              <small className="ml-auto">{type}</small>
              <ChevronRight />
            </button>
          ))}
          {!matches.length && <Empty>No results. Try a different name.</Empty>}
        </div>
      </form>
    </Modal>
  )
}
export default function Workspace() {
  const {
    s,
    page,
    sub,
    role,
    can,
    go,
    user,
    setRole,
    changeYear,
    toggleMode,
    dark,
    popup,
    show,
    notice,
    patch,
    today,
  } = useClub()
  const [collapsed, collapse] = useState(() => localStorage.getItem('compact') === 'yes')
  const [mobile, isMobile] = useState(false)
  useEffect(() => {
    function handle(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        isMobile(false)
        show('search')
      }
      if (e.key === 'Escape') isMobile(false)
    }
    window.addEventListener('keydown', handle)
    return () => window.removeEventListener('keydown', handle)
  })
  const alerts: [string, number, string][] = []
  const late = s.prospects.filter((p) => overdue(p, today)).length
  if (can(1) && late) alerts.push([late + ' prospects need a follow-up', 1, 'overdue'])
  if (can(8) && s.tasks.some((t) => t.priority === 'High' && t.status < 2))
    alerts.push(['High priority council actions', 8, ''])
  if (can(6) && s.invoices.some((i) => !i.paid))
    alerts.push(['Outstanding invoices to review', 6, 'invoices'])
  if (active(s).some(watch))
    alerts.push(['Check in with ' + active(s).filter(watch).length + ' members', 2, 'watchlist'])
  const unread = alerts.filter(([n]) => !s.read.includes(n)).length
  const Page = [
    Dashboard,
    Recruitment,
    Players,
    Players,
    Operations,
    Commercial,
    Commercial,
    Commercial,
    Operations,
    Library,
    Library,
    Library,
    Library,
    Fundraising,
  ][page]
  const kind = popup?.kind
  const PopupContent =
    kind &&
    (kind.startsWith('fund-')
      ? Fundraising
      : ['stage', 'prospect'].includes(kind)
        ? Recruitment
        : ['member', 'selection', 'announce'].includes(kind)
          ? Players
          : ['task', 'event', 'addEvent', 'doc'].includes(kind)
            ? Operations
            : ['sponsor', 'order', 'stock', 'invoice'].includes(kind)
              ? Commercial
              : Library)
  function toggleCollapsed() {
    collapse(!collapsed)
    localStorage.setItem('compact', collapsed ? 'no' : 'yes')
  }
  return (
    <div className={'shell ' + (collapsed ? 'collapsed ' : '') + (mobile ? 'mobile-open' : '')}>
      {mobile && <button className="scrim" aria-label="Close sidebar" onClick={() => isMobile(false)} />}
      <aside>
        <div className="brand">
          <button
            onClick={() => {
              go(0)
              isMobile(false)
            }}
            aria-label="Bulldogs OS home"
          >
            <img alt="" src="/images/crest.png" />
            <span>
              Bulldogs <em>OS</em>
            </span>
          </button>
          <button className="mobile-only" aria-label="Close menu" onClick={() => isMobile(false)}>
            <X />
          </button>
        </div>
        <nav>
          {groups.map((g, k) => {
            const items = pages
              .map((name, i) => ({ name, i }))
              .filter(({ i }) => (i < 5 ? 0 : i < 8 || i === FUND ? 1 : 2) === k && can(i))
            return items.length ? (
              <div className="nav-group" key={g}>
                <h3>{g}</h3>
                {items.map(({ name, i }) => {
                  const Icon = icons[i]
                  return (
                    <button
                      title={name}
                      aria-label={name}
                      key={name}
                      className={i === page ? 'active' : ''}
                      aria-current={i === page ? 'page' : undefined}
                      onClick={() => {
                        go(i)
                        isMobile(false)
                      }}
                    >
                      <Icon />
                      <span>{name}</span>
                    </button>
                  )
                })}
              </div>
            ) : null
          })}
        </nav>
        <div className="side-foot">
          <button
            title="Demo environment"
            onClick={() => {
              go(12)
              isMobile(false)
            }}
          >
            <span className="demo-dot" />
            <span>
              Demo environment<small>{when(today, true)}</small>
            </span>
          </button>
        </div>
      </aside>
      <div className="workspace">
        <header>
          <button
            className="icon-btn desktop-only"
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label="Toggle sidebar"
            onClick={toggleCollapsed}
          >
            <PanelLeft />
          </button>
          <button className="icon-btn mobile-only" aria-label="Open menu" onClick={() => isMobile(true)}>
            <MenuIcon />
          </button>
          <button className="search" aria-label="Search Bulldogs OS" onClick={() => show('search')}>
            <Search />
            <span>Search Bulldogs OS...</span>
            <kbd>⌘ K</kbd>
          </button>
          <div className="grow" />
          <Menu
            label="Select season"
            trigger={
              <span className="season">
                <CalendarDays />
                {s.year} Season
                <ChevronDown />
              </span>
            }
          >
            {[2027, 2026].map((y) => (
              <Item key={y} active={y === s.year} onClick={() => changeYear(y)}>
                {y} Season
              </Item>
            ))}
          </Menu>
          <button
            className="icon-btn theme"
            title={'Switch to ' + (dark ? 'light' : 'dark') + ' mode'}
            aria-label="Toggle dark mode"
            onClick={toggleMode}
          >
            {dark ? <Sun /> : <Moon />}
          </button>
          <Menu
            label="Notifications"
            trigger={
              <span className="bell icon-btn">
                <Bell />
                {unread > 0 && <i />}
              </span>
            }
          >
            <div className="menu-head">Notifications · {unread} unread</div>
            {alerts.map(([n, i, sec]) => (
              <Item
                key={n}
                onClick={() => {
                  patch({ read: [...s.read, n] })
                  go(i, sec)
                }}
              >
                {!s.read.includes(n) && <span className="unread" />}
                {n}
              </Item>
            ))}
            {unread > 0 && (
              <Item onClick={() => patch({ read: alerts.map(([n]) => n) })}>Mark all as read</Item>
            )}
          </Menu>
          <span className="separator" />
          <Menu
            label="User profile"
            trigger={
              <span className="profile">
                <Avatar size={35} name={user} />
                <span>
                  {user}
                  <small>{role ? roles[role] : 'Club President'}</small>
                </span>
                <ChevronDown />
              </span>
            }
          >
            <Item
              onClick={() => {
                location.hash = 'site'
              }}
            >
              <Globe />
              View club website
            </Item>
            <div className="menu-head">Switch demo role</div>
            {roles.map((r, i) => (
              <Item key={r} onClick={() => setRole(i)} active={role === i}>
                {r}
              </Item>
            ))}
            <Item onClick={() => go(12)}>
              <Settings />
              Settings
            </Item>
          </Menu>
        </header>
        <main>
          <Suspense fallback={<div className="empty">Loading…</div>}>
            <Page key={page + ':' + s.year + ':' + role + ':' + sub} />
          </Suspense>
        </main>
      </div>
      {popup && (
        <Suspense fallback={null} key={kind + popup.id}>
          {kind === 'search' ? (
            <SearchModal />
          ) : kind === 'metric' ? (
            <MetricModal index={+popup.id} />
          ) : kind === 'briefing' ? (
            <Modal title="Council Briefing">
              <div className="stack">
                <p>Prepared for {when(today, true)} · Executive summary</p>
                <Briefing full />
              </div>
            </Modal>
          ) : PopupContent ? (
            <PopupContent modal />
          ) : null}
        </Suspense>
      )}
      {notice && (
        <div className="toast" role="status">
          <ShieldCheck />
          {notice}
        </div>
      )}
    </div>
  )
}
