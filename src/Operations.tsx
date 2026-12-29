import { useFunds, FUND } from './fund/store'
import { useState } from 'react'
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  FileText,
  MapPin,
  Check,
  UserPlus,
  Clock,
  GripVertical,
  Milestone,
  ArrowRight,
} from 'lucide-react'
import { useClub } from './club'
import {
  council,
  eventTypes,
  money,
  offset,
  owners,
  pct,
  timeLabel,
  uid,
  when,
  type ClubEvent,
  isListed,
  type Task,
} from './data'
import {
  CheckList,
  Empty,
  Field,
  Fields,
  Filter,
  formValues,
  Heading,
  Modal,
  Panel,
  Person,
  Progress,
  Submit,
  Table,
  Tabs,
  Tag,
} from './ui'
import { eventColors, Goals } from './dashboard'
const status = ['To do', 'In progress', 'Complete'],
  priority = ['High', 'Medium', 'Low']
function EventDialog() {
  const { s, today, popup, patch, user, role, show, can } = useClub()
  const event = s.events.find((e) => e.id === popup?.id)
  const [edit, setEdit] = useState(!event || popup?.extra === 'edit')
  const [entry, setEntry] = useState('')
  const [adding, add] = useState(false)
  const [guests, listGuests] = useState(false)
  const canEdit = role === 0 || role === 1
  function update(value: Partial<ClubEvent>, message?: string) {
    patch({ events: s.events.map((e) => (e.id === event?.id ? { ...e, ...value } : e)) }, message)
  }
  const { events, open, publicUrl, calendar } = useFunds()
  if (popup?.id.startsWith('fund:')) {
    const f = events.find((x) => x.id === popup.id.slice(5))!
    const row = calendar.find((x) => x.id === popup.id)!
    return (
      <Modal title={f.title}>
        <div className="stack">
          <Tag tone="blue">Fundraiser</Tag>
          <p>{f.description}</p>
          <Fields
            pairs={[
              ['Date', when(f.date, true)],
              ['Start', timeLabel(f.time)],
              ['Venue', f.place],
              ['Organiser', row.organiser],
            ]}
          />
          <div className="actions">
            {can(FUND) && (
              <button className="btn primary" onClick={() => open(f.id)}>
                Manage event
              </button>
            )}
            {f.published && (
              <a className="btn" href={publicUrl(f.id)}>
                Public event page
              </a>
            )}
          </div>
        </div>
      </Modal>
    )
  }
  if (!event || edit)
    return (
      <Modal title={event ? 'Edit event' : 'Create event'} wide>
        <form
          className="form-grid"
          onSubmit={(e) => {
            e.preventDefault()
            const v = formValues(e.currentTarget)
            if (!v.title || !v.place) return
            const x: ClubEvent = {
              id: event?.id || uid(),
              listed: v.type !== 'Council' && v.listed === 'on',
              title: v.title,
              date: v.date,
              time: v.time,
              place: v.place,
              type: v.type,
              organiser: v.organiser,
              budget: +v.budget,
              estimate: +v.estimate,
              guests: event?.guests || [],
              list:
                event?.list ||
                ['Confirm venue', 'Assign volunteers', 'Send reminders'].map((name) => ({
                  name,
                  done: false,
                })),
            }
            patch(
              { events: event ? s.events.map((y) => (y.id === x.id ? x : y)) : [...s.events, x] },
              x.title + (event ? ' updated' : ' added to calendar'),
            )
            show('event', x.id)
            setEdit(false)
          }}
        >
          <Field full required label="Event title" name="title" defaultValue={event?.title} />
          <Field
            type="date"
            label="Date"
            required
            name="date"
            min={s.year + '-01-01'}
            max={s.year + '-12-31'}
            defaultValue={event?.date || popup?.extra || today}
          />
          <Field
            type="time"
            label="Start time"
            name="time"
            required
            defaultValue={event?.time || '18:00'}
          />
          <Field name="type" label="Event type" options={eventTypes} defaultValue={event?.type} />
          <Field
            label="Organiser"
            name="organiser"
            options={owners}
            defaultValue={event?.organiser || user}
          />
          <Field label="Venue" name="place" full required defaultValue={event?.place} />
          <Field
            label="Estimated attendance"
            name="estimate"
            type="number"
            min={0}
            defaultValue={event?.estimate ?? 30}
            required
          />
          <Field
            label="Budget ($)"
            name="budget"
            type="number"
            min={0}
            defaultValue={event?.budget ?? 0}
            required
          />
          <label className="span-all flex gap-2 items-center">
            <input type="checkbox" name="listed" defaultChecked={event && isListed(event)} /> List on the
            club website (excludes council meetings)
          </label>
          <Submit label={event ? 'Save changes' : 'Create event'} />
        </form>
      </Modal>
    )
  const attending = event.guests.includes(user)
  return (
    <Modal title={event.title}>
      <div className="stack">
        <div className="split">
          <Tag tone={eventColors[eventTypes.indexOf(event.type)]}>{event.type}</Tag>
          {canEdit && event.id !== 'e9' && (
            <button className="btn compact" onClick={() => setEdit(true)}>
              Edit event
            </button>
          )}
        </div>
        <Fields
          pairs={[
            ['Date and time', when(event.date, true) + ' · ' + timeLabel(event.time)],
            ['Venue', event.place],
            ['Organiser', event.organiser],
            ['Budget', money(event.budget)],
          ]}
        />
        <div>
          <div className="split mb-2">
            <b>Registrations</b>
            {event.guests.length} of {event.estimate} expected
          </div>
          <Progress value={pct(event.guests.length, event.estimate)} />
        </div>
        <div className="actions">
          <button
            className="btn primary"
            onClick={() =>
              update(
                { guests: attending ? event.guests.filter((g) => g !== user) : [...event.guests, user] },
                attending ? 'Registration cancelled' : 'Registered for ' + event.title,
              )
            }
          >
            {attending ? <Check /> : <UserPlus />}
            {attending ? 'Cancel registration' : 'Register me'}
          </button>
          <button className="btn" onClick={() => listGuests(!guests)}>
            {guests ? 'Hide' : 'View'} attendees
          </button>
        </div>
        {guests && (
          <p className="text-sm max-h-36 overflow-auto">
            {event.guests.join(' · ') || 'No registrations yet'}
          </p>
        )}
        <div>
          <div className="split">
            <h3>Operational checklist</h3>
            {canEdit && (
              <button className="link" onClick={() => add(!adding)}>
                {adding ? 'Cancel' : '+ Add task'}
              </button>
            )}
          </div>
          {adding && (
            <form
              className="flex gap-2 mt-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (entry.trim()) {
                  update({ list: [...event.list, { name: entry, done: false }] })
                  setEntry('')
                  add(false)
                }
              }}
            >
              <label className="finder">
                <input
                  value={entry}
                  onChange={(e) => setEntry(e.target.value)}
                  aria-label="Checklist item"
                  required
                />
              </label>
              <button className="btn">Add</button>
            </form>
          )}
          <fieldset disabled={!canEdit}>
            <CheckList items={event.list} onChange={(list) => update({ list })} />
          </fieldset>
        </div>
      </div>
    </Modal>
  )
}
function Calendar() {
  const { s, sub, today, show, role } = useClub()
  const [view, set] = useState(0),
    [type, filter] = useState('All events'),
    [month, setMonth] = useState(sub === 'nationals' ? 9 : 6)
  const first = new Date(s.year, month, 1)
  const start = s.year + '-' + String(month + 1).padStart(2, '0') + '-01'
  const canEdit = role === 0 || role === 1
  const events = useFunds()
    .calendar.filter(
      (e) => (type === 'All events' || e.type === type) && e.date.startsWith(start.slice(0, 7)),
    )
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const n = Math.ceil((new Date(s.year, month + 1, 0).getDate() + first.getDay()) / 7) * 7
  return (
    <div className="page">
      <Heading title="Calendar & Events" description="Training, match days and club commitments.">
        {canEdit && (
          <button
            className="btn primary"
            onClick={() => show('addEvent', '', month === 6 ? today : start)}
          >
            <Plus />
            New event
          </button>
        )}
      </Heading>
      <Tabs options={['Calendar', 'Agenda']} value={view} set={set} />
      <div className="split tools">
        <div className="actions">
          <button
            className="btn compact"
            aria-label="Previous month"
            disabled={!month}
            onClick={() => setMonth(month - 1)}
          >
            <ChevronLeft />
          </button>
          <h2 className="min-w-32 justify-center">
            {first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <button
            className="btn compact"
            aria-label="Next month"
            disabled={month === 11}
            onClick={() => setMonth(month + 1)}
          >
            <ChevronRight />
          </button>
          <button className="btn compact" onClick={() => setMonth(6)}>
            Today
          </button>
        </div>
        <Filter label="Event type" value={type} set={filter} options={['All events', ...eventTypes]} />
      </div>
      {view === 0 ? (
        <div className="calendar panel">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <b key={d}>{d}</b>
          ))}
          {Array.from({ length: n }, (_, i) => {
            const date = offset(start, i - first.getDay()),
              out = !date.startsWith(start.slice(0, 7))
            return (
              <div className={out ? 'outside' : ''} key={date}>
                <button
                  aria-label={'Create event ' + date}
                  disabled={out || !canEdit}
                  className={date === today ? 'current-date' : ''}
                  onClick={() => show('addEvent', '', date)}
                >
                  {Number(date.slice(-2))}
                </button>
                {events
                  .filter((e) => e.date === date)
                  .map((e) => (
                    <button
                      key={e.id}
                      className={'tag ' + eventColors[eventTypes.indexOf(e.type)]}
                      title={e.title + ' · ' + timeLabel(e.time)}
                      onClick={() => show('event', e.id)}
                    >
                      <span>{e.title}</span>
                      <small>{timeLabel(e.time)}</small>
                    </button>
                  ))}
              </div>
            )
          })}
        </div>
      ) : null}
      {(view === 1 || events.length > 0) && (
        <Panel title={view ? 'Event agenda' : 'This month'}>
          <div className="rows">
            {events.map((e) => (
              <button className="event-row" key={e.id} onClick={() => show('event', e.id)}>
                <span className="date-tile">
                  {when(e.date).split(' ')[0]}
                  <b>{+e.date.slice(-2)}</b>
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
                <Tag tone={eventColors[eventTypes.indexOf(e.type)]}>{e.type}</Tag>
                <ChevronRight />
              </button>
            ))}
            {!events.length && <Empty>No events this month</Empty>}
          </div>
        </Panel>
      )}
    </div>
  )
}
function TaskEditor() {
  const { s, today, patch, popup, close, user } = useClub()
  const t = s.tasks.find((x) => x.id === popup!.id)
  return (
    <Modal title={t ? 'Edit action item' : 'New action item'}>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault()
          const v = formValues(e.currentTarget)
          if (!v.title) return
          const x: Task = {
            id: t?.id || uid(),
            title: v.title,
            due: v.due,
            owner: v.owner,
            status: status.indexOf(v.status),
            priority: v.priority,
          }
          patch(
            { tasks: t ? s.tasks.map((a) => (a.id === t.id ? x : a)) : [...s.tasks, x] },
            'Council action ' + (t ? 'updated' : 'created'),
          )
          close()
        }}
      >
        <Field label="Action" name="title" defaultValue={t?.title} full required />
        <Field label="Owner" name="owner" options={owners} defaultValue={t?.owner || user} />
        <Field
          label="Deadline"
          name="due"
          type="date"
          required
          defaultValue={t?.due || offset(today, 7)}
        />
        <Field
          name="priority"
          label="Priority"
          options={priority}
          defaultValue={t?.priority || 'Medium'}
        />
        <Field
          name="status"
          label="Status"
          options={status}
          defaultValue={status[t?.status ?? Number(popup?.extra ?? 0)]}
        />
        <Submit label={t ? 'Save changes' : 'Create task'} />
      </form>
    </Modal>
  )
}
const docs = [
  [
    'July meeting agenda',
    'Council meeting · 60 minutes',
    'Welcome and conflicts of interest (5 min). Confirm the June minutes and review outstanding actions (10 min).',
    'Review new-player conversions and the retention watchlist (10 min). Discuss accommodation, travel deposits and the Nationals budget (20 min).',
    'Vote on the travel allocation. Assign owners for golf day sponsorships and confirm next meeting (15 min).',
  ],
  [
    'June meeting minutes',
    'June 17 · Clubrooms · All portfolios represented',
    'The council accepted the financial report and agreed to keep annual membership at $150. The recruitment officer reported strong referrals through current players.',
    'Approved the August golf day. Jack will coordinate sponsors and Ava will confirm volunteers. The travel budget was deferred until July pending quotes.',
  ],
  [
    'Annual operating plan',
    'January – December',
    'Q1 · Renew insurance, publish fixtures and invite returning members. The secretary and treasurer own these renewals.',
    'Q2 · Run the recruitment drive and start regular training. Pair new players with a mentor.',
    'Q3 · Finalise squad depth and travel funding. Confirm registrations before September.',
    'Q4 · Compete at Nationals, reconcile expenses and complete a written handover for each portfolio.',
  ],
  [
    'Club constitution',
    'Governance · Demo copy',
    'The council oversees membership, finance and competition operations. Members elect portfolio holders at the annual general meeting.',
    'A majority of seated council members constitutes a quorum. Declare conflicts before deliberation and record decisions in the register.',
  ],
  [
    'Financial delegations',
    'Governance · Demo copy',
    'The treasurer reconciles the club accounts each month. Reimbursements require a receipt and approval from an officer other than the claimant.',
    'Council approval is required for unbudgeted commitments above $500. Record the vote in meeting minutes and link the expense to the relevant budget line.',
  ],
  [
    'Code of conduct',
    'Governance · Demo copy',
    'Players, coaches and volunteers commit to respectful conduct on and off the field, including in club group chats.',
    'Report concerns privately to the president or secretary. Record the report securely and restrict access to those involved in its resolution.',
  ],
]
function Council() {
  const { s, sub, show, patch } = useClub()
  const [tab, set] = useState(sub === 'strategy' ? 1 : 0),
    [owner, filter] = useState('All owners')
  function move(id: string, n: number) {
    if (s.tasks.some((t) => t.id === id))
      patch(
        { tasks: s.tasks.map((t) => (t.id === id ? { ...t, status: n } : t)) },
        'Task moved to ' + status[n],
      )
  }
  const items = s.tasks.filter((t) => owner === 'All owners' || t.owner === owner)
  return (
    <div className="page">
      <Heading
        title="Council & Governance"
        description="People, priorities and the decisions behind the club."
      >
        <button className="btn primary" onClick={() => show('task')}>
          <Plus />
          New task
        </button>
      </Heading>
      <Tabs
        options={[
          'Action items',
          'Strategy',
          'Council directory',
          'Meetings & documents',
          'Decision register',
        ]}
        value={tab}
        set={set}
      />
      {tab === 0 && (
        <>
          <div className="split">
            <h2>Task board</h2>
            <Filter
              label="Filter tasks"
              options={['All owners', ...owners]}
              value={owner}
              set={filter}
            />
          </div>
          <div className="task-board">
            {status.map((st, i) => (
              <section
                className="lane"
                key={st}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault()
                  move(e.dataTransfer.getData('text/plain'), i)
                }}
              >
                <div className="lane-title">
                  {st}
                  <span>{items.filter((t) => t.status === i).length}</span>
                  <button
                    className="icon-btn ml-auto"
                    aria-label={'Add task to ' + st}
                    onClick={() => show('task', '', String(i))}
                  >
                    <Plus />
                  </button>
                </div>
                {items
                  .filter((t) => t.status === i)
                  .map((t) => (
                    <div
                      className="panel task stack"
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', t.id)}
                      key={t.id}
                    >
                      <div className="split">
                        <Tag tone={['red', 'amber', 'blue'][priority.indexOf(t.priority)]}>
                          {t.priority}
                        </Tag>
                        <GripVertical />
                      </div>
                      <button
                        className={'text-left font-semibold ' + (i === 2 ? 'done' : '')}
                        onClick={() => show('task', t.id)}
                      >
                        {t.title}
                      </button>
                      <Person name={t.owner} small />
                      <div className="split">
                        <small>Due {when(t.due)}</small>
                        <button className="link" onClick={() => move(t.id, (i + 1) % 3)}>
                          {['Start', 'Complete', 'Reopen'][i]}
                          <ArrowRight />
                        </button>
                      </div>
                    </div>
                  ))}
              </section>
            ))}
          </div>
        </>
      )}
      {tab === 1 && (
        <>
          <Goals full />
          <button className="btn w-fit" onClick={() => show('doc', 2)}>
            <Milestone />
            Read annual operating plan
          </button>
        </>
      )}
      {tab === 2 && (
        <div className="two">
          {council.map(([name, portfolio, desc]) => (
            <Panel key={name}>
              <Person name={name} info={portfolio} />
              <p className="mt-3">{desc}</p>
            </Panel>
          ))}
        </div>
      )}
      {tab === 3 && (
        <Panel title="Council documents">
          <div className="rows">
            {docs.map(([title, detail], i) => (
              <button className="row" key={title} onClick={() => show('doc', i)}>
                <FileText />
                <span>
                  <b>{title}</b>
                  <small>{detail}</small>
                </span>
                <ChevronRight className="ml-auto" />
              </button>
            ))}
          </div>
        </Panel>
      )}
      {tab === 4 && (
        <Panel title="Decision register">
          <Table
            heads={['Decision', 'Meeting', 'Owner', 'Outcome']}
            rows={[
              [
                'Nationals travel budget',
                'July',
                owners[2],
                s.tasks[0].status === 2 ? 'Approved' : 'Pending vote',
              ],
              ['Annual dues set at $150', 'June', owners[2], 'Approved'],
              ['August golf day', 'June', owners[7], 'Approved'],
              ['Extend the mentor program', 'May', owners[4], 'Approved'],
            ].map(([name, m, o, result]) => [
              name,
              m,
              o,
              <Tag tone={result === 'Approved' ? 'green' : 'amber'}>{result}</Tag>,
            ])}
          />
        </Panel>
      )}
    </div>
  )
}
export default function Operations({ modal }: { modal?: boolean }) {
  const { popup, page } = useClub()
  if (modal) {
    if (popup?.kind === 'doc') {
      const [title, detail, ...parts] = docs[+popup.id]
      return (
        <Modal title={title}>
          <div className="stack">
            <b>{detail}</b>
            {parts.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </Modal>
      )
    }
    return popup?.kind === 'task' ? <TaskEditor /> : <EventDialog />
  }
  return page === 4 ? <Calendar /> : <Council />
}
