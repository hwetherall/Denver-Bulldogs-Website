import { useFunds } from './fund/store'
import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowDownRight,
  Users,
  UserPlus,
  Activity,
  Handshake,
  Wallet,
  HeartPulse,
  Trophy,
  TrendingUp,
  TriangleAlert,
  Scale,
  ClipboardList,
  ChevronRight,
  CalendarDays,
  MapPin,
  Clock,
  Check,
  ArrowRight,
} from 'lucide-react'
import {
  active,
  attendanceAvg,
  expensesByCategory,
  contribution,
  daysBetween,
  dues,
  money,
  nationals,
  overdue,
  pct,
  pipeline,
  programs,
  retention,
  sales,
  sponsorRevenue,
  timeLabel,
  when,
  watch,
  type Season,
  type Task,
} from './data'
import { useClub } from './club'
import { Avatar, Fields, Panel, LinkButton, Modal, Progress, Filter, Tag, Empty } from './ui'
import {
  format,
  Funnel,
  metricNames,
  metrics,
  months,
  Plot,
  Spark,
  targets,
  TrendPanel,
  trends,
} from './charts'
export const eventColors = ['blue', 'red', 'purple', 'amber', 'green', 'green', 'blue', 'red']
const icons = [Users, UserPlus, Activity, Handshake, Wallet, HeartPulse]
const sections = [2, 1, 3, 5, 6, 2]
export function MetricModal({ index: k }: { index: number }) {
  const { s, go, can } = useClub()
  const history = trends(s)[k],
    value = history[6],
    previous = history[5]
  const stats: [string, string][][] = [
    programs.map((p) => [p + ' program', String(active(s).filter((m) => m.program === p).length)]),
    [
      ['Open enquiries', String(pipeline(s).filter((p) => !p.stage).length)],
      ['In progress', String(pipeline(s).filter((p) => p.stage).length)],
    ],
    [
      ['Sessions this season', '24'],
      ['Last session', '51 players'],
    ],
    [
      ['Active agreements', String(s.sponsors.filter((a) => a.stage === 'Active').length)],
      ['Annual target', money(targets[k])],
    ],
    [
      ['Dues collected', money(dues(s))],
      ['Merchandise sales', money(sales(s))],
    ],
    [
      ['Returning members', String(active(s).filter((m) => m.years > 1).length)],
      ['Retention watchlist', String(active(s).filter(watch).length)],
    ],
  ]
  return (
    <Modal
      title={
        [
          'Active Members',
          'Recruitment Pipeline',
          'Average Training Attendance',
          'Sponsorship Revenue',
          'Club Cash Balance',
          'Membership Retention',
        ][k]
      }
    >
      <div className="stack">
        <div className="split">
          <h1>{format(k, value)}</h1>
          <Tag tone="blue">
            {pct(value, targets[k])}% of {format(k, targets[k])} goal
          </Tag>
        </div>
        <Progress value={pct(value, targets[k])} />
        <Plot
          names={[metricNames[k]]}
          data={history.map((v, i) => ({ label: months[i], value: v }))}
          dollars={[3, 4].includes(k)}
          percent={k === 5}
          height={175}
        />
        <Fields
          pairs={[
            [months[5] + ' ' + s.year, format(k, previous)],
            ['Change this month', (value >= previous ? '+' : '') + format(k, value - previous)],
            ...stats[k],
          ]}
        />
        {can(sections[k]) && (
          <button className="btn primary" onClick={() => go(sections[k], k === 5 ? 'watchlist' : '')}>
            View{' '}
            {['membership', 'pipeline', 'football operations', 'sponsorship', 'finance', 'watchlist'][k]}
            <ArrowRight />
          </button>
        )}
      </div>
    </Modal>
  )
}
function Kpis() {
  const { s, show, can } = useClub()
  const values = metrics(s)
  return (
    <div className="kpis">
      {metricNames.map((name, i) => {
        const Icon = icons[i],
          delta = pct(values[i] - trends(s)[i][5], trends(s)[i][5])
        return can(sections[i]) || i === 2 ? (
          <button key={name} className="kpi panel" onClick={() => show('metric', i)}>
            <span className="kpi-label">
              <Icon />
              {name}
            </span>
            <strong>{format(i, values[i])}</strong>
            <span className="delta">
              <b className={delta < 0 ? 'negative' : ''}>
                {delta < 0 ? <ArrowDownRight /> : <ArrowUpRight />}
                {Math.abs(delta)}%
              </b>{' '}
              vs last month
            </span>
            <Spark index={i} />
            <span className="target-preview">
              <span>
                {pct(values[i], targets[i])}% of {format(i, targets[i])} goal
              </span>
              <Progress value={pct(values[i], targets[i])} />
            </span>
          </button>
        ) : null
      })}
    </div>
  )
}
export function briefing(s: Season, today: string) {
  const overdueCount = s.prospects.filter((p) => overdue(p, today)).length,
    count = active(s).length - trends(s)[0][5]
  return [
    [
      'Highlights',
      count +
        ' more active members since June. Sponsorship is at ' +
        pct(sponsorRevenue(s), 40000) +
        '% of target.',
      'This season ' +
        active(s).filter((x) => x.years === 1).length +
        ' new members have joined. Ask their mentors what helped them settle in and share it with the recruitment team.',
    ],
    [
      'Needs attention',
      overdueCount
        ? overdueCount + ' prospects have gone 48 hours without contact.'
        : 'All prospects have received a timely follow-up.',
      active(s).filter(watch).length +
        ' members have also seen attendance decline. Arrange personal check-ins before the next training session.',
    ],
    [
      'Decision required',
      s.tasks[0].status === 2
        ? 'Travel budget approved. Confirm group bookings.'
        : 'Approve the $18,000 Nationals travel budget.',
      'The treasurer has prepared the travel estimate. Confirm the deposit limit at the next council meeting on ' +
        when(s.events.find((e) => e.id === 'e1')!.date) +
        '.',
    ],
  ]
}
export function Briefing({ full = false }: { full?: boolean }) {
  const { s, show, go, today } = useClub()
  return (
    <Panel
      className="briefing"
      title={
        <>
          <ClipboardList className="accent" />
          Council Briefing
        </>
      }
      actions={!full && <LinkButton onClick={() => show('briefing')}>Full briefing</LinkButton>}
    >
      <div className="rows">
        {briefing(s, today).map(([title, text, more], i) => {
          const Icon = [TrendingUp, TriangleAlert, Scale][i]
          return (
            <button
              className="brief-row"
              key={title}
              onClick={() => (full ? go([2, 1, 8][i], i === 1 ? 'overdue' : '') : show('briefing'))}
            >
              <span className={'tile ' + ['green', 'amber', 'blue'][i]}>
                <Icon />
              </span>
              <span>
                <b>{title}</b>
                <small>
                  {text}
                  {full && ' ' + more}
                </small>
              </span>
              {full && <ChevronRight />}
            </button>
          )
        })}
      </div>
    </Panel>
  )
}
export function Upcoming() {
  const { calendar } = useFunds()
  const { go, show, today } = useClub()
  return (
    <Panel
      title={
        <>
          <CalendarDays className="accent" />
          Upcoming Events
        </>
      }
      actions={<LinkButton onClick={() => go(4)}>View calendar</LinkButton>}
    >
      <div className="rows">
        {calendar
          .filter((e) => e.date >= today)
          .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
          .slice(0, 3)
          .map((e) => (
            <button key={e.id} className="event-row" onClick={() => show('event', e.id)}>
              <span className="date-tile">
                {when(e.date).split(' ')[0]}
                <b>{Number(e.date.slice(-2))}</b>
              </span>
              <span className="grow">
                <b>{e.title}</b>
                <small>
                  <Clock />
                  {timeLabel(e.time)}
                  <MapPin />
                  {e.place}
                </small>
              </span>
              <ChevronRight />
            </button>
          ))}
      </div>
    </Panel>
  )
}
export function goals(s: Season): [string, number, number][] {
  return [
    ['Active club members', active(s).length, 130],
    ['Membership retention', retention(s), 90],
    ['Average training attendance', attendanceAvg(s), 55],
    ['Sponsorship revenue', sponsorRevenue(s), 40000],
    ['Community outreach sessions', s.goals[0], 20],
    ['Volunteer workshops', s.goals[1], 10],
  ]
}
export function Goals({ full = false }: { full?: boolean }) {
  const { s, go, patch } = useClub()
  return (
    <Panel
      title="Strategic Objectives"
      actions={!full && <LinkButton onClick={() => go(8, 'strategy')}>View all</LinkButton>}
    >
      <div className="stack">
        {goals(s)
          .slice(0, full ? 6 : 4)
          .map(([title, val, target], i) => (
            <div key={title}>
              <div className="split mb-2">
                <b>{title}</b>
                <span className="actions">
                  {format([0, 5, 2, 3, 0, 0][i], val)} / {format([0, 5, 2, 3, 0, 0][i], target)}
                  {i > 3 && (
                    <button
                      className="btn compact"
                      disabled={val === target}
                      onClick={() =>
                        patch(
                          { goals: s.goals.map((g, j) => (i === j + 4 ? g + 1 : g)) },
                          title + ' updated',
                        )
                      }
                    >
                      + Log session
                    </button>
                  )}
                </span>
              </div>
              <Progress value={pct(val, target)} />
            </div>
          ))}
      </div>
    </Panel>
  )
}
export function TaskList() {
  const { s, go, show, patch } = useClub()
  function toggle(t: Task) {
    patch(
      { tasks: s.tasks.map((x) => (x.id === t.id ? { ...x, status: 2 } : x)) },
      'Completed ' + t.title,
    )
  }
  const items = s.tasks.filter((t) => t.status !== 2)
  return (
    <Panel title="Council Actions" actions={<LinkButton onClick={() => go(8)}>View board</LinkButton>}>
      <div className="rows">
        {items.slice(0, 4).map((t) => (
          <div key={t.id} className="row">
            <input
              type="checkbox"
              aria-label={'Complete ' + t.title}
              checked={false}
              onChange={() => toggle(t)}
            />
            <button className="grow text-left" onClick={() => show('task', t.id)}>
              {t.title}
            </button>
            <small>{when(t.due)}</small>
            <Avatar size={26} name={t.owner} />
          </div>
        ))}
        {!items.length && <Empty>All tasks complete</Empty>}
      </div>
    </Panel>
  )
}
export const categories = [
  'Membership dues',
  'Sponsorship',
  'Merchandise',
  'Events',
  'Football',
  'Nationals',
  'Administration',
]
export function ledger(s: Season) {
  const revenues = [dues(s), sponsorRevenue(s), sales(s), 8400 + contribution(s), 0, 0, 0]
  const expenses = expensesByCategory(s)
  const weights = [
    [8, 13, 24, 18, 17, 12],
    [15, 16, 8, 15, 15, 15],
    [6, 10, 15, 23, 20, 12],
    [4, 5, 31, 6, 21, 20],
    [9, 18, 10, 24, 12, 22],
    [6, 8, 12, 15, 23, 10],
    [12, 15, 10, 15, 10, 15],
  ]
  function split(val: number, idx: number) {
    const values = weights[idx].map((w) => Math.round((w * val) / 100))
    return [...values, val - values.reduce((a, b) => a + b, 0)]
  }
  return categories.map((name, i) => ({
    name,
    income: split(revenues[i], i),
    spend: split(expenses[i], i),
    budget: [0, 2500, 6000, 8500, 24500, 18000, 5500][i],
  }))
}

export function FinanceChart({
  category = 'All categories',
  month = -1,
}: {
  category?: string
  month?: number
}) {
  const { s } = useClub(),
    [range, set] = useState('This season')
  const data = ledger(s).filter((x) => category === 'All categories' || category === x.name)
  const points = months.map((label, i) => ({
    label,
    value: data.reduce((a, x) => a + x.income[i], 0),
    prev: data.reduce((a, x) => a + x.spend[i], 0),
  }))
  return (
    <Panel
      title="Revenue vs Expenditure"
      actions={
        month < 0 && (
          <Filter
            small
            label="Financial range"
            options={['This season', 'Last 3 months']}
            set={set}
            value={range}
          />
        )
      }
    >
      <Plot
        bar
        dollars
        data={
          month < 0
            ? points.slice(range === 'This season' ? 0 : -3)
            : data.map((d) => ({
                label: d.name.split(' ')[0],
                value: d.income[month],
                prev: d.spend[month],
              }))
        }
        names={['Revenue', 'Expenditure']}
      />
    </Panel>
  )
}
export default function Dashboard() {
  const { s, today, go, role, can } = useClub()
  return (
    <div className="dashboard">
      <section className="hero">
        <div className="hero-copy">
          <h1>State of the Bulldogs</h1>
          <p>
            {s.year} Season <span>—</span> Club Performance Overview
          </p>
        </div>
        <button
          title={'Countdown from ' + when(today, true) + ' · View Nationals details'}
          className="countdown"
          onClick={() => (can(3) ? go(3, 'nationals') : go(4, 'nationals'))}
        >
          <Trophy />
          <span>
            <b>USAFL Nationals</b>
            <small>
              October {s.year === 2027 ? 15 : 9}, {s.year}
            </small>
          </span>
          <strong>
            {daysBetween(today, nationals(s.year))}
            <small>DAYS TO GO</small>
          </strong>
        </button>
      </section>
      <Kpis />
      <div className="dash-grid">
        <TrendPanel />
        {can(1) ? <Funnel prospects={s.prospects} /> : <Upcoming />}
        {role === 0 && <Briefing />}
        {can(1) && <Upcoming />}
        <TrendPanel training />
        {can(6) && <FinanceChart />}
        <Panel
          title="Football Programs"
          actions={can(3) && <LinkButton onClick={() => go(3)}>View squads</LinkButton>}
        >
          <div className="stack">
            {programs.map((p, i) => {
              const ms = active(s).filter((m) => m.program === p)
              return (
                <div key={p}>
                  <div className="split mb-2">
                    <b>{p} program</b>
                    <strong>{ms.length} players</strong>
                  </div>
                  <Progress value={pct(ms.length, active(s).length)} color={i ? '#ec4257' : undefined} />
                  <small>
                    {ms.filter((m) => m.squad === 'Firsts').length} firsts ·{' '}
                    {ms.filter((m) => m.available === 'Yes').length} available for Nationals
                  </small>
                </div>
              )
            })}
          </div>
        </Panel>
        {role === 0 && (
          <>
            <TaskList />
            <Goals />
            <Panel title="Recent Club Activity">
              <div className="rows">
                {s.activity.slice(0, 4).map((item, i) => (
                  <div className="row" key={i}>
                    <span className="tile blue">
                      <Check />
                    </span>
                    {item}
                  </div>
                ))}
              </div>
            </Panel>
          </>
        )}
      </div>
    </div>
  )
}
