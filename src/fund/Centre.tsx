import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowRight,
  ChevronRight,
  CalendarDays,
  Plus,
  Copy,
  Ticket,
  MapPin,
  Target,
  HandCoins,
  TrendingUp,
  Clock3,
  BadgeDollarSign,
  ChartColumn,
  CalendarRange,
} from 'lucide-react'
import { money, pct, when } from '../data'
import { useClub } from '../club'
import { Empty, Filter, Heading, Panel, Progress, Tag, Table } from '../ui'
import { Plot } from '../charts'
import { Artwork, toolsFor } from './Artwork'
import { useFunds } from './store'
import { metrics } from './finance'
import { activeGuests, hours, isOpen, type Fund } from './model'
export function EventStatus({ e }: { e: Fund }) {
  const { today } = useFunds()
  return e.end < today ? (
    <Tag>Completed</Tag>
  ) : isOpen(e, today) ? (
    <Tag tone="green">On sale</Tag>
  ) : (
    <Tag tone="amber">{e.type === 1 && !e.approval ? 'Approval needed' : 'Draft'}</Tag>
  )
}
export function Centre() {
  const { events, today, year, open, organiser } = useFunds()
  const { show } = useClub()
  const [range, filter] = useState('All events')
  const all = events.toSorted((a, b) => a.date.localeCompare(b.date))
  const upcoming = all.filter((e) => e.end >= today)
  const sum = (fn: (e: Fund) => number) => events.reduce((a, e) => a + fn(e), 0)
  const net = sum((e) => metrics(e).net)
  const project = (e: Fund) => metrics(e, e.end >= today)
  const projected = sum((e) => project(e).net)
  const chart = Array.from({ length: 12 }, (_, i) => {
    const set = all.filter((e) => Number(e.date.slice(5, 7)) <= i + 1)
    return {
      label: new Date(year, i, 1).toLocaleDateString('en', { month: 'short' }),
      value: set.reduce((a, e) => a + project(e).gross, 0),
      prev: set.reduce((a, e) => a + project(e).net, 0),
    }
  })
  const stats = [
    ['Revenue YTD', money(sum((e) => metrics(e).gross)), BadgeDollarSign],
    ['Net fundraising profit', money(net), TrendingUp],
    ['Upcoming events', upcoming.length, CalendarDays],
    ['Tickets sold', sum((e) => metrics(e).paid), Ticket],
    ['Avg. profit per event', money(net / events.length), ChartColumn],
    ['Sponsorship', money(sum((e) => metrics(e).sponsor)), HandCoins],
    ['Volunteer hours', sum(hours) + ' h', Clock3],
  ] as const
  return (
    <div className="page fund">
      <Heading
        title="Fundraising"
        description={year + ' Season — Events & Fundraising Centre · Illustrative figures'}
      >
        {organiser && (
          <>
            <button className="btn" onClick={() => show('fund-copy')}>
              <Copy />
              Playbooks
            </button>
            <button className="btn primary" onClick={() => show('fund-create')}>
              <Plus />
              Create event
            </button>
          </>
        )}
      </Heading>
      <div className="fund-performance">
        <div className="fund-goal">
          <div className="actions">
            <Target />
            Annual fundraising target
          </div>
          <strong>$50,000</strong>
          <Progress value={pct(net, 50000)} />
          <div className="split">
            <span>{pct(net, 50000)}% reached</span>
            <span>{money(Math.max(0, 50000 - net))} to go</span>
          </div>
        </div>
        <div className="fund-stats panel">
          {stats.map(([label, value, Icon]) => (
            <div key={label}>
              <span>
                <Icon />
                {label}
              </span>
              <strong>{value}</strong>
            </div>
          ))}
          <div className="fund-projected">
            <span>
              <Target />
              Projected profit
            </span>
            <strong>{money(projected)}</strong>
          </div>
        </div>
      </div>
      <div className="split">
        <h2>Upcoming events</h2>
        <button
          className="link"
          onClick={() =>
            document.getElementById('year-calendar')?.scrollIntoView({ behavior: 'smooth' })
          }
        >
          <CalendarRange />
          Annual calendar
        </button>
      </div>
      <div className="fund-cards">
        {upcoming.map((e) => {
          const shortcut = organiser ? toolsFor(e.type)[0] : undefined
          return (
            <article className="panel event-card" key={e.id}>
              <button className="event-cover" aria-label={e.title} onClick={() => open(e.id)}>
                <Artwork e={e} />
              </button>
              <div className="event-info">
                <div className="split">
                  <b>
                    <CalendarDays />
                    {when(e.date)}
                    {e.end !== e.date ? ' – ' + when(e.end) : ''}
                  </b>
                  <EventStatus e={e} />
                </div>
                <small>
                  <MapPin />
                  {e.place}
                </small>
                <div className="split figures">
                  <div>
                    <small>Registrations</small>
                    <b>
                      {activeGuests(e).length} <em>/ {e.capacity}</em>
                    </b>
                  </div>
                  <div>
                    <small>Projected profit</small>
                    <b>{money(metrics(e, true).net)}</b>
                  </div>
                </div>
                <div className="split">
                  <button className="btn compact" onClick={() => open(e.id)}>
                    Manage <ChevronRight />
                  </button>
                  <button className="link" onClick={() => open(e.id, shortcut?.[0] || 'financials')}>
                    {shortcut?.[1] || 'Financials'}
                    <ArrowUpRight />
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>
      {!upcoming.length && <Empty>No upcoming events</Empty>}
      <div className="dash-grid">
        <Panel title="Annual projections" actions={<Tag tone="blue">Season plan</Tag>}>
          <Plot dollars names={['Revenue', 'Net profit']} data={chart} secondColor="#14a180" />
          <small className="mt-3">Completed event results plus upcoming event budgets.</small>
        </Panel>
        <Panel title="Event profitability">
          <div className="stack">
            {all.map((e) => {
              const n = project(e).net
              return (
                <button key={e.id} className="fund-compare" onClick={() => open(e.id, 'financials')}>
                  <span>{e.title.replace(/^Bulldogs /, '')}</span>
                  <Progress
                    value={pct(Math.abs(n), Math.max(1, ...all.map((x) => Math.abs(project(x).net))))}
                    color={n < 0 ? 'var(--red)' : e.end < today ? '#18a575' : undefined}
                  />
                  <b>{money(n)}</b>
                </button>
              )
            })}
            <small>Green denotes completed events. Blue shows projections.</small>
          </div>
        </Panel>
      </div>
      <div id="year-calendar">
        <Panel
          title={'Fundraising calendar · ' + year}
          actions={
            <Filter
              label="Filter events"
              options={['All events', 'Upcoming', 'Completed']}
              value={range}
              set={filter}
            />
          }
        >
          <Table
            heads={['Event', 'Date', 'Status', 'Tickets sold', 'Revenue', 'Net profit', '']}
            rows={all
              .filter((e) => range === 'All events' || e.end < today === (range === 'Completed'))
              .map((e) => [
                <button onClick={() => open(e.id)}>
                  <b>{e.title}</b>
                </button>,
                when(e.date),
                <EventStatus e={e} />,
                metrics(e).paid,
                money(metrics(e).gross),
                money(metrics(e).net),
                <div className="actions">
                  {organiser && (
                    <button className="btn compact" onClick={() => show('fund-create', '', e.id)}>
                      <Copy />
                      Duplicate
                    </button>
                  )}
                  <button className="link" onClick={() => open(e.id)}>
                    Open
                    <ArrowRight />
                  </button>
                </div>,
              ])}
          />
        </Panel>
      </div>
    </div>
  )
}
