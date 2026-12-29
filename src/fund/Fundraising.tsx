import { ArrowLeft, ExternalLink, Plus, Copy, ChevronRight, Pencil, ShieldCheck } from 'lucide-react'
import { money, when, timeLabel, pct } from '../data'
import { useClub } from '../club'
import { Empty, Modal, Panel, Summary, Tag, Progress, Tabs } from '../ui'
import { Artwork, Sponsors, toolsFor } from './Artwork'
import { Centre, EventStatus } from './Centre'
import { metrics } from './finance'
import { activeGuests, approved, hours, type Fund } from './model'
import { useFunds, useEvent } from './store'
import { Cup, DisplayButtons, ScoreDialog } from './Cup'
import { Poker, Levels, disclaimer } from './Poker'
import { Accommodation, Carpools, LodgingDialog } from './Alpine'
import { Financials, Wizard, Copies } from './Planning'
import { PublicEvent } from './Public'
import { Operations, Compliance, Volunteers, Partners, Marketing, Review } from './Management'
import { Registrations, TicketDialog } from './Tickets'
import '@fontsource/barlow-condensed/latin-700-italic.css'
import '@fontsource/barlow-condensed/latin-700.css'
import '@fontsource/dm-serif-display/latin-400.css'
import './fund.css'

export default function Fundraising({ modal }: { modal?: boolean }) {
  const { event, publicView } = useFunds()
  if (modal) return <FundModal />
  if (publicView)
    return event ? <PublicEvent /> : <Empty>This event page is not available in this browser.</Empty>
  if (event) return <EventHome e={event} />
  return <Centre />
}
const nav = [
  ['overview', 'Overview'],
  ['registrations', 'Registrations'],
  ['operations', 'Operations'],
  ['volunteers', 'Volunteers'],
  ['sponsors', 'Sponsors'],
  ['marketing', 'Marketing'],
  ['financials', 'Financials'],
  ['risk', 'Risk & compliance'],
  ['review', 'Post-event review'],
]
function EventHome({ e }: { e: Fund }) {
  const { open, view, publicUrl, organiser } = useEvent()
  const { show } = useClub()
  const sections = organiser
    ? nav
    : nav.filter(([key]) => ['overview', 'financials', 'registrations', 'risk'].includes(key))
  const tools = organiser ? toolsFor(e.type) : []
  const tool = tools.find((x) => x[0] === view)
  const isScreen = organiser && [0, 1].includes(e.type) && view === 'display'
  if (isScreen) return <div className="fund display-root">{e.type === 0 ? <Cup /> : <Poker />}</div>
  const tab = sections.findIndex((x) => x[0] === view)
  const content: Record<string, () => React.ReactNode> = {
    overview: Overview,
    registrations: Registrations,
    operations: Operations,
    volunteers: Volunteers,
    sponsors: Partners,
    marketing: Marketing,
    financials: Financials,
    risk: Compliance,
    review: Review,
    groups: Cup,
    bracket: Cup,
    clock: Poker,
    tables: Poker,
    rooms: Accommodation,
    rides: Carpools,
  }
  const Content = tab >= 0 || tool ? content[view] : Overview
  return (
    <div className="page fund">
      <div className="split tools">
        <button className="link" onClick={() => open()}>
          <ArrowLeft />
          Fundraising
        </button>
        <div className="actions">
          {organiser && (
            <>
              <button className="btn compact" onClick={() => show('fund-create', e.id)}>
                <Pencil />
                Edit event
              </button>
              <button className="btn compact" onClick={() => show('fund-create', '', e.id)}>
                <Copy />
                Duplicate
              </button>
            </>
          )}
          <a href={publicUrl(e.id)} className="btn compact" target="_blank" rel="noreferrer">
            Public page
            <ExternalLink />
          </a>
        </div>
      </div>
      <div className="split tools">
        <div>
          <div className="actions">
            <h1>{e.title}</h1>
            <EventStatus e={e} />
          </div>
          <p className="mt-1">
            {when(e.date, true)}
            {e.end !== e.date ? ' – ' + when(e.end) : ''} · {timeLabel(e.time)} MT · {e.place}
          </p>
        </div>
        {organiser && (
          <div className="actions">
            {e.type <= 1 && <DisplayButtons display={false} />}
            <button className="btn primary" onClick={() => show('fund-register')}>
              <Plus />
              Add registration
            </button>
          </div>
        )}
      </div>
      {tools.length > 0 && (
        <div className={'actions shortcuts ' + (e.type === 1 ? 'forest' : '')}>
          {[...tools, ['financials', 'Profit calculator']].map(([id, label]) => (
            <button
              key={id}
              aria-pressed={id === view || (id === 'financials' && view === 'calculator')}
              className={
                'btn ' + (id === view || (id === 'financials' && view === 'calculator') ? 'primary' : '')
              }
              onClick={() => open(e.id, id === 'financials' ? 'calculator' : id)}
            >
              {label}
              <ChevronRight />
            </button>
          ))}
        </div>
      )}
      <Tabs
        options={sections.map((x) => x[1])}
        value={view === 'calculator' ? sections.findIndex((x) => x[0] === 'financials') : tab}
        set={(i) => open(e.id, sections[i][0])}
      />
      {view === 'calculator' ? <Financials initial={1} /> : <Content />}
    </div>
  )
}
function Overview() {
  const { event: e, open, organiser } = useEvent()
  const figures = metrics(e, true),
    actual = metrics(e)
  return (
    <>
      <div className="event-intro">
        <Artwork e={e} large />
        <Panel title="Fundraising goal" actions={<Tag tone="blue">Illustrative</Tag>}>
          <div className="stack">
            <h1>{money(e.goal)}</h1>
            <Progress value={pct(actual.net, e.goal)} />
            <small>
              {money(actual.net)} net to date · {money(figures.net)} projected
            </small>
            <button className="link" onClick={() => open(e.id, 'calculator')}>
              Model scenarios <ChevronRight />
            </button>
          </div>
        </Panel>
      </div>
      {e.type === 1 && (
        <div className="banner amber">
          <ShieldCheck />
          <span>
            {disclaimer} {!approved(e) && 'Public registration is locked.'}
          </span>
          <button className="link" onClick={() => open(e.id, 'risk')}>
            Review format <ChevronRight />
          </button>
        </div>
      )}
      <Summary
        values={[
          [
            'Registrations',
            actual.n + ' / ' + e.capacity,
            'View ticket inventory',
            () => open(e.id, 'registrations'),
          ],
          ['Gross revenue', money(actual.gross), 'Collected to date', () => open(e.id, 'financials')],
          [
            'Volunteer hours',
            hours(e),
            'Committed',
            organiser ? () => open(e.id, 'volunteers') : undefined,
          ],
          [
            'Check-in',
            activeGuests(e).filter((g) => g.checked).length,
            'Attendees arrived',
            () => open(e.id, 'registrations'),
          ],
        ]}
      />
      <div className="two">
        <Panel title="Event details">
          <p>{e.description}</p>
          {e.type === 3 && (
            <p className="mt-2">
              {e.accommodation}. Lift passes, equipment rental and transport are separate costs.
            </p>
          )}
        </Panel>
        <Panel title="Sponsors">
          <Sponsors e={e} />
          {!e.sponsors.length && <Empty>No partners assigned</Empty>}
        </Panel>
      </div>
    </>
  )
}
function FundModal() {
  const { popup } = useClub()
  const { organiser } = useFunds()
  if (!organiser)
    return (
      <Modal title="Restricted">
        <Empty>Only council organisers can make this change.</Empty>
      </Modal>
    )
  switch (popup?.kind) {
    case 'fund-create':
      return <Wizard />
    case 'fund-copy':
      return <Copies />
    case 'fund-score':
    case 'fund-draw':
    case 'fund-fill':
      return <ScoreDialog />
    case 'fund-levels':
      return <Levels />
    case 'fund-room':
    case 'fund-car':
      return <LodgingDialog />
    default:
      return <TicketDialog />
  }
}
