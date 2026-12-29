import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Menu, X } from 'lucide-react'
import { useClub } from '../club'
import { site } from './shared'
import { Home, News, Story, Club, Teams } from './Club'
import { Schedule, Events, EventPage } from './Schedule'
import { Join, Partners } from './Enquiries'
import { Shop } from './Shop'
import '@fontsource/anton/latin-400.css'
import '@fontsource/barlow-condensed/latin-700-italic.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/dm-serif-display/latin-400.css'
import '../fund/fund.css'
import './site.css'

const sections: Record<string, string> = {
  '': 'Home',
  club: 'Our Club',
  teams: 'Teams',
  schedule: 'Schedule',
  events: 'Events',
  news: 'News',
  partners: 'Partners',
  shop: 'Shop',
  join: 'Join the Club',
}
function Brand() {
  return (
    <a className="db-brand" href={site()} aria-label="Denver Bulldogs home">
      <img src="/images/crest.png" alt="" />
      <span>
        Denver <b>Bulldogs</b>
      </span>
    </a>
  )
}
function Navigation({ section }: { section: string }) {
  const [expanded, setExpanded] = useState(false)
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLDivElement>(null)
  const menuToggle = useRef<HTMLButtonElement>(null)
  const clubToggle = useRef<HTMLButtonElement>(null)
  const children = ['club', 'teams', 'partners']
  function close() {
    setOpen(false)
    setExpanded(false)
  }
  useEffect(() => {
    if (open) header.current?.querySelector<HTMLAnchorElement>('#club-menu a')?.focus()
  }, [open])
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        if (expanded) {
          setExpanded(false)
          clubToggle.current?.focus()
        } else if (open) {
          setOpen(false)
          menuToggle.current?.focus()
        }
      }
    }
    function outside(e: Event) {
      if (!header.current?.contains(e.target as Node)) close()
    }
    document.addEventListener('keydown', key)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('focusin', outside)
    return () => {
      document.removeEventListener('keydown', key)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('focusin', outside)
    }
  }, [open, expanded])
  function link(id: string) {
    return (
      <a
        key={id}
        href={site(id)}
        onClick={section === id ? close : undefined}
        aria-current={section === id ? 'page' : undefined}
      >
        {sections[id]}
      </a>
    )
  }
  return (
    <div className="db-header" role="banner" ref={header}>
      <div className="db-wrap db-bar">
        <Brand />
        <div
          id="club-menu"
          role="navigation"
          aria-label="Main"
          className={'db-nav' + (open ? ' is-open' : '')}
        >
          {link('')}
          <div
            className="db-group"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node)) setExpanded(false)
            }}
          >
            <button
              ref={clubToggle}
              className={children.includes(section) ? 'is-current' : ''}
              aria-expanded={expanded}
              onClick={() => setExpanded(!expanded)}
            >
              Our Club
              <ChevronDown />
            </button>
            {expanded && (
              <div className="db-dropdown">
                {children.map(link)}
                <a href="https://www.denverbulldogs.com/contact" target="_blank" rel="noreferrer">
                  Contact ↗
                </a>
              </div>
            )}
          </div>
          {['schedule', 'events', 'news', 'shop'].map(link)}
        </div>
        <div className="db-actions">
          <a className="db-button db-outline" href="#command-centre" onClick={close}>
            BulldogsOS
          </a>
          <a className="db-button db-join" href={site('join')} onClick={close}>
            Join the Club <ArrowUpRight />
          </a>
        </div>
        <button
          ref={menuToggle}
          className="db-menu"
          aria-expanded={open}
          aria-controls="club-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </div>
  )
}
function Footer() {
  const { s } = useClub()
  return (
    <footer className="db-foot">
      <div className="db-wrap">
        <div className="db-footlinks">
          <Brand />
          <div>
            {Object.entries(sections)
              .filter(([id]) => id)
              .map(([id, name]) => (
                <a href={site(id)} key={id}>
                  {name}
                </a>
              ))}
          </div>
        </div>
        <div className="db-colophon">
          <a target="_blank" rel="noreferrer" href="https://www.denverbulldogs.com/contact">
            Contact the club <ArrowUpRight />
          </a>
          <a href="https://www.instagram.com/denverbulldogsfooty/" target="_blank" rel="noreferrer">
            Instagram <ArrowUpRight />
          </a>
          <a href="https://www.facebook.com/DenverBulldogsAFC/" target="_blank" rel="noreferrer">
            Facebook <ArrowUpRight />
          </a>
        </div>
        <div className="db-colophon">
          <span>© {s.year} Denver Bulldogs Australian Rules Football Club</span>
          <span>Local demo · Sample season data</span>
          <a href="#command-centre">
            Bulldogs OS <ArrowUpRight />
          </a>
        </div>
      </div>
    </footer>
  )
}
export default function Website() {
  const { sub, s } = useClub()
  const [page, id] = sub.split('/')
  const section = page === 'fixture' ? 'schedule' : page
  const heading = sections[section]
  useEffect(() => {
    window.scrollTo(0, 0)
    document.title =
      heading && page
        ? heading + ' · Denver Bulldogs'
        : 'Denver Bulldogs · Australian Rules Football Club'
  }, [heading, page])
  const pages: Record<string, React.ReactNode> = {
    '': <Home />,
    club: <Club />,
    teams: <Teams />,
    schedule: <Schedule />,
    events: <Events />,
    fixture: <EventPage id={id} />,
    news: id ? <Story id={id} /> : <News />,
    partners: <Partners />,
    join: <Join program={id} />,
    shop: <Shop />,
  }
  return (
    <div className="db-site" data-route={sub} key={sub + s.year}>
      <Navigation section={section} />
      <main>{pages[page] ?? <Home />}</main>
      <Footer />
    </div>
  )
}
