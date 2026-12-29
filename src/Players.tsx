import { useState } from 'react'
import { ChevronLeft, ChevronRight, UserRoundPen, Plus, Check, CalendarDays, Trophy } from 'lucide-react'
import { useClub } from './club'
import {
  active,
  emailFor,
  money,
  matchResults,
  nationals,
  newMember,
  pct,
  programs,
  retention,
  timeLabel,
  uid,
  watch,
  when,
  type Member,
  type Prospect,
} from './data'
import {
  Avatar,
  Field,
  Fields,
  Filter,
  Finder,
  formValues,
  Heading,
  LinkButton,
  Modal,
  Panel,
  Person,
  Progress,
  Submit,
  Summary,
  Table,
  Tabs,
  Tag,
} from './ui'
import { TrendPanel } from './charts'

const games = ['Available', 'Pending', 'Unavailable'],
  nationalsStatus = ['Yes', 'Undecided', 'No'],
  positions = ['Midfield', 'Defence', 'Forward', 'Ruck']
const yearWord = (n: number) => n + ' year' + (n === 1 ? '' : 's')
function MemberForm() {
  const { s, popup, patch, role, close, go } = useClub()
  const current = s.members.find((m) => m.id === popup?.id)
  const [error, setError] = useState('')
  const m = current || newMember({ id: uid(), name: '', program: programs[0], email: '' } as Prospect)
  const admin = role === 0,
    coach = role === 1
  function submit(f: HTMLFormElement) {
    const v = formValues(f)
    if (admin && !v.name) return setError('Enter a member name.')
    if (
      admin &&
      [...s.members, ...s.prospects].some(
        (x) => x.id !== m.id && x.email.toLowerCase() === (v.email || emailFor(v.name)).toLowerCase(),
      )
    )
      return setError('A member with that email already exists.')
    const next = {
      ...m,
      ...(admin
        ? {
            name: v.name,
            program: v.program,
            email: v.email || emailFor(v.name),
            years: +v.years,
            status: v.status,
            emergency: v.emergency === 'On file',
          }
        : {}),
      ...([0, 3].includes(role) ? { paid: v.paid === 'Paid' } : {}),
      ...(admin || coach
        ? {
            match: v.match,
            available: v.available,
            squad: v.squad,
            position: v.position,
            attendance: +v.attendance,
            games: +v.games,
          }
        : {}),
      notes: ['Profile updated', ...m.notes],
    }
    patch(
      {
        members: current ? s.members.map((x) => (x.id === next.id ? next : x)) : [next, ...s.members],
        prospects: s.prospects.map((p) =>
          p.id === next.id ? { ...p, name: next.name, email: next.email, program: next.program } : p,
        ),
      },
      next.name + (current ? ' updated' : ' joined the club'),
    )
    close()
    if (!current) go(2, next.id)
  }
  return (
    <Modal title={current ? 'Edit ' + m.name : 'Add member'} wide>
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault()
          submit(e.currentTarget)
        }}
      >
        {admin && (
          <>
            <Field name="name" label="Full name" required defaultValue={m.name} />
            <Field name="email" label="Email" type="email" defaultValue={m.email} />
            <Field name="program" label="Program" options={programs} defaultValue={m.program} />
            <Field
              name="years"
              label="Years at club"
              type="number"
              required
              min={1}
              max={30}
              defaultValue={m.years}
            />
            <Field
              name="status"
              label="Membership"
              options={['Active', 'Inactive']}
              defaultValue={m.status}
            />
            <Field
              name="emergency"
              label="Emergency contact"
              options={['On file', 'Missing']}
              defaultValue={m.emergency ? 'On file' : 'Missing'}
            />
          </>
        )}
        {(admin || coach) && (
          <>
            <Field name="squad" label="Squad" options={['Firsts', 'Reserves']} defaultValue={m.squad} />
            <Field name="position" label="Position" options={positions} defaultValue={m.position} />
            <Field name="match" label="Match availability" options={games} defaultValue={m.match} />
            <Field
              name="available"
              label="Nationals availability"
              options={nationalsStatus}
              defaultValue={m.available}
            />
            <Field
              name="attendance"
              label="Training attendance (%)"
              type="number"
              required
              min={0}
              max={100}
              defaultValue={m.attendance}
            />
            <Field
              name="games"
              label="Games played"
              type="number"
              required
              min={0}
              defaultValue={m.games}
            />
          </>
        )}
        {(admin || role === 3) && (
          <Field
            name="paid"
            label="Membership dues · $150"
            options={['Paid', 'Unpaid']}
            defaultValue={m.paid ? 'Paid' : 'Unpaid'}
          />
        )}
        {error && (
          <span role="alert" className="red span-all">
            {error}
          </span>
        )}
        <Submit label={current ? 'Save changes' : 'Add member'} />
      </form>
    </Modal>
  )
}
function MemberProfile({ m }: { m: Member }) {
  const { s, go, show, today, patch, role } = useClub()
  const [note, setNote] = useState('')
  const canPay = role === 0 || role === 3
  const log = (message: string) => {
    patch(
      { members: s.members.map((x) => (x.id === m.id ? { ...x, notes: [message, ...x.notes] } : x)) },
      'Activity recorded',
    )
    setNote('')
  }
  return (
    <div className="page">
      <button className="link w-fit" onClick={() => go(2)}>
        <ChevronLeft />
        All members
      </button>
      <Panel>
        <div className="split">
          <div className="actions">
            <Avatar name={m.name} program={m.program} size={65} />
            <div className="ml-2">
              <h1>{m.name}</h1>
              <p>
                {m.program} {m.squad} · {m.position} · {yearWord(m.years)} at Denver
              </p>
            </div>
          </div>
          {role !== 2 && (
            <button className="btn" onClick={() => show('member', m.id)}>
              <UserRoundPen />
              Edit member
            </button>
          )}
        </div>
      </Panel>
      {watch(m) && (
        <div className="banner amber">
          Retention watchlist · Training attendance dropped {m.prior - m.attendance} percentage points
          since June. Check in personally.
        </div>
      )}
      <Summary
        values={[
          ['Training attendance', m.attendance + '%', 'Previously ' + m.prior + '%'],
          ['Games played', m.games, 'This season'],
          ['Volunteer hours', m.volunteer, 'This season'],
          ['Nationals', m.available, m.registered ? 'Registered' : 'Awaiting registration'],
        ]}
      />
      <div className="two">
        <Panel title="Member details">
          <Fields
            pairs={[
              ['Email', m.email],
              ['Membership', m.status],
              ['Dues', m.paid ? 'Paid · $150' : 'Unpaid · $150'],
              ['Emergency contact', m.emergency ? 'On file' : 'Missing'],
              ['Next match', m.match],
              ['Joined', s.year - m.years + 1],
            ]}
          />
          {!m.paid && canPay && (
            <button
              className="btn mt-5"
              onClick={() =>
                patch(
                  {
                    members: s.members.map((x) =>
                      x.id === m.id
                        ? { ...x, paid: true, notes: ['Paid $150 annual dues', ...x.notes] }
                        : x,
                    ),
                  },
                  'Dues recorded',
                )
              }
            >
              <Check />
              Record payment
            </button>
          )}
        </Panel>
        <Panel title="Activity timeline">
          <form
            className="flex gap-2 mb-4"
            onSubmit={(e) => {
              e.preventDefault()
              if (note.trim()) log(note.trim())
            }}
          >
            <label className="finder grow">
              <input
                required
                placeholder="Log a check-in"
                aria-label="Activity note"
                value={note}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            <button className="btn primary">Log note</button>
          </form>
          <div className="rows">
            {[
              ...m.notes.map((n) => [when(today), n]),
              ...(m.games ? [['Jul 10', 'Played against Dallas Magpies']] : []),
              ...(m.attendance ? [['Jul 6', 'Attended club training']] : []),
              [String(s.year - m.years + 1), 'Joined the Denver Bulldogs'],
            ].map(([d, v], i) => (
              <div className="row" key={i}>
                <small className="min-w-14">{d}</small>
                <span className="break-anywhere">{v}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  )
}
function Members() {
  const { s, sub, show, go, role } = useClub()
  const [tab, setTab] = useState(sub === 'watchlist' ? 1 : 0)
  const [q, search] = useState(''),
    [prog, program] = useState('All programs'),
    [status, setStatus] = useState(sub === 'unpaid' ? 'Unpaid' : 'All statuses'),
    [page, setPage] = useState(0)
  const selected = s.members.find((m) => m.id === sub)
  if (selected) return <MemberProfile m={selected} />
  const all = active(s),
    unpaid = s.members.filter((m) => !m.paid && m.status !== 'Prospect').length,
    returning = all.filter((m) => m.years > 1).length
  const list = s.members.filter(
    (m) =>
      m.status !== 'Prospect' &&
      (!tab || watch(m)) &&
      (m.name + ' ' + m.email).toLowerCase().includes(q.toLowerCase()) &&
      (prog === 'All programs' || m.program === prog) &&
      (status === 'All statuses' ||
        status === m.status ||
        status === (m.paid ? 'Paid' : 'Unpaid') ||
        status === (m.years === 1 ? 'New' : 'Returning')),
  )
  function filter(value: string) {
    setPage(0)
    setTab(0)
    setStatus(value)
    program('All programs')
    search('')
  }
  return (
    <div className="page">
      <Heading title="Membership" description="Member directory, dues and player retention.">
        {role === 0 && (
          <button className="btn primary" onClick={() => show('member')}>
            <Plus />
            Add member
          </button>
        )}
      </Heading>
      <Summary
        values={[
          ['Active members', all.length, 'View current members', () => filter('Active')],
          ['Retention', retention(s) + '%', returning + ' returning members', () => filter('Returning')],
          ['Unpaid dues', money(unpaid * 150), unpaid + ' outstanding', () => filter('Unpaid')],
          ['New players', all.length - returning, 'First season at the club', () => filter('New')],
        ]}
      />
      <Tabs
        options={[
          'Directory',
          'Retention watchlist (' + all.filter(watch).length + ')',
          'Growth & retention',
        ]}
        value={tab}
        set={(v) => {
          filter('All statuses')
          setTab(v)
        }}
      />
      {tab === 2 ? (
        <div className="two">
          <TrendPanel />
          <Panel title="Returning vs new players">
            <div className="stack">
              {programs.map((p) => {
                const ms = all.filter((m) => m.program === p),
                  n = ms.filter((m) => m.years > 1).length
                return (
                  <div key={p}>
                    <div className="split mb-2">
                      <b>{p} program</b>
                      {ms.length} players
                    </div>
                    <Progress value={pct(n, ms.length)} />
                    <small>
                      {n} returning · {ms.length - n} new
                    </small>
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>
      ) : (
        <>
          {tab === 1 && (
            <p>
              Attendance has fallen by 20 percentage points or more. Open a member profile to log a
              check-in.
            </p>
          )}
          <div className="split">
            <div className="actions">
              <Finder
                placeholder="Search members"
                value={q}
                set={(v) => {
                  search(v)
                  setPage(0)
                }}
              />
              <Filter
                label="Program"
                options={['All programs', ...programs]}
                value={prog}
                set={(v) => {
                  program(v)
                  setPage(0)
                }}
              />
              <Filter
                label="Status"
                value={status}
                set={(v) => {
                  setStatus(v)
                  setPage(0)
                }}
                options={['All statuses', 'Active', 'Inactive', 'Unpaid', 'Paid', 'New', 'Returning']}
              />
            </div>
            <small>{list.length} members</small>
          </div>
          <Panel>
            <Table
              heads={[
                'Member',
                'Status',
                'Dues',
                'Program',
                'Years',
                'Training',
                'Games',
                'Nationals',
                '',
              ]}
              rows={list.slice(page * 12, page * 12 + 12).map((m) => [
                <button onClick={() => go(2, m.id)}>
                  <Person name={m.name} program={m.program} info={m.email} />
                </button>,
                <Tag tone={m.status === 'Active' ? 'green' : 'gray'}>{m.status}</Tag>,
                <Tag tone={m.paid ? 'green' : 'amber'}>{m.paid ? 'Paid' : 'Unpaid'}</Tag>,
                m.program,
                m.years,
                <span className={watch(m) ? 'red' : ''}>
                  {tab === 1 && m.prior + '% → '}
                  {m.attendance}%
                </span>,
                m.games,
                m.available,
                <button aria-label={'View ' + m.name} className="icon-btn" onClick={() => go(2, m.id)}>
                  <ChevronRight />
                </button>,
              ])}
            />
          </Panel>
          {list.length > 12 && (
            <div className="actions justify-end">
              <button className="btn" disabled={!page} onClick={() => setPage(page - 1)}>
                Previous
              </button>
              Page {page + 1} of {Math.ceil(list.length / 12)}
              <button
                className="btn"
                disabled={(page + 1) * 12 >= list.length}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
            </div>
          )}
        </>
      )}
    </div>
  )
}
function Announce() {
  const { s, popup, close, patch, user } = useClub()
  return (
    <Modal title="Coaching announcement">
      <form
        className="stack"
        onSubmit={(e) => {
          e.preventDefault()
          const v = formValues(e.currentTarget)
          if (!v.message) return
          patch(
            {
              announcements: [
                { message: v.message, program: v.program, author: user },
                ...s.announcements,
              ],
            },
            'Posted to the demo team board',
          )
          close()
        }}
      >
        <Field name="program" label="Program" options={programs} defaultValue={popup!.id} />
        <label className="field">
          Message
          <textarea rows={5} name="message" required />
        </label>
        <Submit label="Post announcement" />
      </form>
    </Modal>
  )
}
function Football() {
  const { s, patch, sub, show, go, today } = useClub()
  const [tab, setTab] = useState(sub === 'nationals' ? 3 : 0),
    [prog, program] = useState(programs[0]),
    [squad, setSquad] = useState('All squads'),
    [q, search] = useState('')
  const all = active(s).filter(
      (x) => x.program === prog && (squad === 'All squads' || x.squad === squad),
    ),
    members = all.filter((m) => m.name.toLowerCase().includes(q.toLowerCase()))
  const ms = all.filter((x) => x.available === 'Yes'),
    selected = s.selection[prog] || [],
    eligible = all.filter((m) => m.match === 'Available')
  const ready = [
    ms.length,
    ms.filter((m) => m.registered).length,
    ms.filter((m) => m.travel).length,
    ms.filter((m) => m.room).length,
  ]
  function update(m: Member, v: Partial<Member>) {
    patch({
      members: s.members.map((x) => (x.id === m.id ? { ...m, ...v } : x)),
      ...(v.match && v.match !== 'Available'
        ? { selection: { ...s.selection, [prog]: selected.filter((x) => x !== m.id) } }
        : {}),
    })
  }
  const profile = (m: Member) => (
    <button onClick={() => go(2, m.id)}>
      <Person name={m.name} program={m.program} info={m.position + ' · ' + m.squad} />
    </button>
  )
  const matches = s.events
    .filter((e) => e.type === 'Match day' && e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  return (
    <div className="page">
      <Heading title="Football Operations" description="Squads, fixtures and preparation for Nationals.">
        <Filter label="Program" options={programs} value={prog} set={program} />
        <Filter
          label="Squad"
          options={['All squads', 'Firsts', 'Reserves']}
          value={squad}
          set={setSquad}
        />
      </Heading>
      <Tabs
        options={['Squad', 'Team selection', 'Fixtures & results', 'Nationals readiness', 'Coaching']}
        value={tab}
        set={setTab}
      />
      {tab === 3 ? (
        <>
          <Panel
            className="readiness"
            title={
              <>
                <Trophy />
                USAFL Nationals · {when(nationals(s.year), true)}
              </>
            }
            actions={<LinkButton onClick={() => show('event', 'e9')}>Event details</LinkButton>}
          >
            <div className="two">
              {['Available', 'Registered', 'Travel booked', 'Accommodation booked'].map((name, i) => (
                <div key={name}>
                  <div className="split mb-2">
                    {name}
                    <b>
                      {ready[i]} / {i ? ms.length : all.length}
                    </b>
                  </div>
                  <Progress value={pct(ready[i], i ? ms.length : all.length)} />
                </div>
              ))}
            </div>
          </Panel>
          <Summary
            values={positions.map((p) => [
              p + ' depth',
              ms.filter((m) => m.position === p).length,
              'Confirmed players',
            ])}
          />
          <div className="split">
            <Finder value={q} set={search} placeholder="Search players" />
            <small>{ms.length - ready[3]} players still need accommodation</small>
          </div>
          <Panel>
            <Table
              heads={['Player', 'Availability', 'Registration', 'Travel booked', 'Room booked']}
              rows={members.map((m) => [
                profile(m),
                <Filter
                  small
                  label={m.name + ' Nationals'}
                  options={nationalsStatus}
                  value={m.available}
                  set={(available) => update(m, { available })}
                />,
                ...(['registered', 'travel', 'room'] as const).map((key) => (
                  <input
                    type="checkbox"
                    aria-label={m.name + ' ' + key}
                    disabled={m.available !== 'Yes'}
                    checked={m[key]}
                    onChange={() => update(m, { [key]: !m[key] })}
                  />
                )),
              ])}
            />
          </Panel>
        </>
      ) : null}
      {tab < 2 && (
        <>
          <Summary
            values={[
              ['Squad size', all.length, prog + ' program'],
              ['Available', eligible.length, 'Next match'],
              ['Selected', all.filter((m) => selected.includes(m.id)).length, 'Next match'],
              [
                'Training attendance',
                pct(
                  all.reduce((v, m) => v + m.attendance, 0),
                  all.length * 100,
                ) + '%',
                'Squad average',
              ],
            ]}
          />
          <div className="split">
            <Finder value={q} set={search} placeholder="Find a player" />
            <b>
              {matches.length
                ? matches[0].title + ' · ' + when(matches[0].date)
                : 'No upcoming fixtures'}
            </b>
          </div>
          {tab === 1 && (
            <p>Select available players for the match squad. Changes are saved automatically.</p>
          )}
          <Panel>
            <Table
              heads={['Player', 'Training', 'Games', 'Availability', tab ? 'Match squad' : 'Profile']}
              rows={members.map((m) => [
                profile(m),
                m.attendance + '%',
                m.games,
                <Filter
                  small
                  label={m.name + ' availability'}
                  value={m.match}
                  options={games}
                  set={(match) => update(m, { match })}
                />,
                tab ? (
                  <label className="actions">
                    <input
                      aria-label={'Select ' + m.name}
                      type="checkbox"
                      disabled={m.match !== 'Available'}
                      checked={selected.includes(m.id)}
                      onChange={() =>
                        patch({
                          selection: {
                            ...s.selection,
                            [prog]: selected.includes(m.id)
                              ? selected.filter((id) => id !== m.id)
                              : [...selected, m.id],
                          },
                        })
                      }
                    />
                    {selected.includes(m.id) ? 'Selected' : 'Select'}
                  </label>
                ) : (
                  <button className="btn compact" onClick={() => show('member', m.id)}>
                    Update player
                  </button>
                ),
              ])}
            />
          </Panel>
        </>
      )}
      {tab === 2 && (
        <div className="two">
          <Panel title="Upcoming fixtures">
            <div className="rows">
              {matches.map((e) => (
                <button className="row" key={e.id} onClick={() => show('event', e.id)}>
                  <CalendarDays />
                  <span>
                    <b>{e.title}</b>
                    <small>
                      {when(e.date)} · {timeLabel(e.time)} · {e.place}
                    </small>
                  </span>
                  <ChevronRight className="ml-auto" />
                </button>
              ))}
            </div>
          </Panel>
          <Panel title={prog + ' results'}>
            <Table
              heads={['Opponent', 'Date', 'Result']}
              rows={matchResults.map(({ team, date, scores }) => [
                team,
                date,
                <Tag tone={scores[0].startsWith('L') ? 'red' : 'green'}>
                  {scores[programs.indexOf(prog)]}
                </Tag>,
              ])}
            />
          </Panel>
        </div>
      )}
      {tab === 4 && (
        <div className="two">
          <Panel
            title="Coaching announcements"
            actions={
              <button className="btn compact" onClick={() => show('announce', prog)}>
                <Plus />
                New post
              </button>
            }
          >
            <div className="rows">
              {s.announcements
                .filter((a) => a.program === prog)
                .map((a, i) => (
                  <div className="py-4" key={i}>
                    <Person name={a.author} />
                    <p className="mt-2">{a.message}</p>
                  </div>
                ))}
            </div>
          </Panel>
          <Panel title="Season objectives">
            <div className="stack">
              {[
                ['Squad availability', eligible.length, all.length],
                ['Nationals registrations', ready[1], ms.length],
                ['Players above 80% training', all.filter((x) => x.attendance > 80).length, all.length],
              ].map(([k, v, t]) => (
                <div key={k}>
                  <div className="split mb-2">
                    {k}
                    <b>
                      {v} / {t}
                    </b>
                  </div>
                  <Progress value={pct(+v, +t)} />
                </div>
              ))}
            </div>
          </Panel>
        </div>
      )}
    </div>
  )
}
export default function Players({ modal }: { modal?: boolean }) {
  const { page, popup } = useClub()
  return modal ? (
    popup?.kind === 'announce' ? (
      <Announce />
    ) : (
      <MemberForm />
    )
  ) : page === 2 ? (
    <Members />
  ) : (
    <Football />
  )
}
