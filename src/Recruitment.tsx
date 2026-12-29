import { useState, useRef } from 'react'
import {
  DndContext,
  DragOverlay,
  TouchSensor,
  MouseSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  Plus,
  Clock3,
  ArrowRight,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  GripVertical,
  CalendarDays,
  NotebookText,
} from 'lucide-react'
import { useClub } from './club'
import {
  daysBetween,
  emailFor,
  nextActions,
  newMember,
  overdue,
  owners,
  pct,
  pipeline,
  programs,
  prosStage,
  sources,
  stages,
  uid,
  when,
  type Prospect,
  type Season,
} from './data'
import {
  Avatar,
  Empty,
  Field,
  Filter,
  Finder,
  formValues,
  Heading,
  Modal,
  Panel,
  Person,
  Submit,
  Summary,
  Table,
  Tabs,
  Tag,
} from './ui'
import { Plot } from './charts'

const stageColors = ['#4584ef', '#a270dc', '#ec9c34', '#2eb1ba', '#4274db', '#20ab7f', '#16845c']
function changes(s: Season, p: Prospect): Partial<Season> {
  const old = s.prospects.find((x) => x.id === p.id)
  const prospects = old ? s.prospects.map((x) => (x.id === p.id ? p : x)) : [p, ...s.prospects]
  const member = s.members.find((m) => m.id === p.id)
  const members = member
    ? s.members.map((m) =>
        m.id === p.id
          ? {
              ...m,
              name: p.name,
              email: p.email,
              program: p.program,
              status: p.stage < 5 ? 'Prospect' : m.status === 'Prospect' ? 'Active' : m.status,
            }
          : m,
      )
    : p.stage >= 5
      ? [newMember(p), ...s.members]
      : s.members
  return { prospects, members }
}
function ProspectForm() {
  const { s, close, patch, today, popup, go } = useClub()
  const p = s.prospects.find((x) => x.id === popup!.id)
  const [contact, setContact] = useState(p?.contact || '')
  const [stage, setStage] = useState(p?.stage || Number(popup!.extra) || 0)
  const [action, setAction] = useState(p?.action ?? nextActions[stage])
  function changeStage(n: number) {
    if (action === nextActions[stage]) setAction(nextActions[n])
    setStage(n)
  }
  const [enquiry, setEnquiry] = useState(p?.enquiry || today)
  const [error, setError] = useState('')
  function submit(form: HTMLFormElement) {
    const v = formValues(form)
    if (!v.name || !v.action) return setError('Enter a name and next action.')
    const email = v.email || emailFor(v.name)
    if (
      [...s.prospects, ...s.members].some(
        (x) => x.id !== p?.id && x.email.toLowerCase() === email.toLowerCase(),
      )
    )
      return setError('A player with this email already exists.')
    const item: Prospect = {
      id: p?.id || uid(),
      name: v.name,
      program: v.program,
      source: v.source,
      owner: v.owner,
      email,
      enquiry,
      contact,
      stage,
      action: v.action,
      sport: v.sport,
      notes: v.notes,
      web: p?.web ?? false,
      history: p
        ? prosStage(p, stage, today).history.map((h, i) => (i ? h : { stage: h.stage, date: enquiry }))
        : [{ stage, date: enquiry }],
    }
    patch(changes(s, item), v.name + (p ? ' updated' : ' added to ' + stages[stage].toLowerCase()))
    close()
  }
  return (
    <Modal
      title={p ? <Person name={p.name} program={p.program} info="Prospect profile" /> : 'Add prospect'}
      wide
    >
      <form
        className="form-grid"
        onSubmit={(e) => {
          e.preventDefault()
          submit(e.currentTarget)
        }}
      >
        {p && overdue({ ...p, contact, stage, enquiry }, today) && (
          <div className="banner amber span-all">
            <AlertCircle /> No contact in 48 hours
          </div>
        )}
        <Field
          name="name"
          label="Full name"
          required
          placeholder="First and last name"
          defaultValue={p?.name}
        />
        <Field
          name="email"
          label="Email"
          type="email"
          placeholder="name@example.com"
          defaultValue={p?.email}
        />
        <Field name="program" label="Football program" options={programs} defaultValue={p?.program} />
        <label className="field">
          Pipeline stage
          <select value={stage} onChange={(e) => changeStage(+e.target.value)}>
            {stages.map((st, i) => (
              <option value={i} key={st}>
                {st}
              </option>
            ))}
          </select>
        </label>
        <Field name="source" label="Recruitment source" options={sources} defaultValue={p?.source} />
        <Field
          name="owner"
          label="Assigned owner"
          options={owners}
          defaultValue={p?.owner || owners[4]}
        />
        <Field
          name="enquiry"
          label="Date of enquiry"
          value={enquiry}
          onChange={(e) => setEnquiry(e.target.value)}
          type="date"
          required
          max={today}
        />
        <label className="field">
          Last contact
          <span className="flex gap-2">
            <input
              aria-label="Last contact"
              type="date"
              min={enquiry}
              max={today}
              value={contact}
              onChange={(e) => setContact(e.target.value)}
            />
            <button
              type="button"
              className="btn compact"
              onClick={() => {
                setContact(today)
                if (!stage) changeStage(1)
              }}
            >
              Today
            </button>
          </span>
        </label>
        <Field
          name="action"
          required
          label="Next action"
          value={action}
          onChange={(e) => setAction(e.target.value)}
        />
        <Field
          name="sport"
          label="Sporting experience"
          defaultValue={p?.sport}
          placeholder="Previous sports or clubs"
        />
        <label className="field span-all">
          Notes
          <textarea
            name="notes"
            defaultValue={p?.notes}
            rows={3}
            placeholder="Anything the recruitment team should know?"
          />
        </label>
        {p && (
          <div className="span-all text-xs">
            <b>Stage history</b>
            <p className="mt-1">
              {p.history.map((x) => stages[x.stage] + ' · ' + when(x.date)).join(' → ')}
            </p>
            {p.stage >= 5 && (
              <button className="link mt-2" type="button" onClick={() => go(2, p.id)}>
                View member profile <ArrowRight />
              </button>
            )}
          </div>
        )}
        {stage >= 5 && (!p || p.stage < 5) && (
          <p className="span-all text-xs">
            Saving will add this player to the active membership database.
          </p>
        )}
        {error && (
          <div role="alert" className="red span-all">
            {error}
          </div>
        )}
        <Submit label={p ? 'Save changes' : 'Add prospect'} />
      </form>
    </Modal>
  )
}
function Face({ p }: { p: Prospect }) {
  const { today } = useClub()
  return (
    <>
      <div className="split">
        <Person name={p.name} program={p.program} info={p.source} />
        <GripVertical />
      </div>
      <div className="actions">
        <Tag tone={p.program === programs[0] ? 'blue' : 'purple'}>{p.program}</Tag>
        {overdue(p, today) && (
          <Tag tone="red">
            <Clock3 />
            48h overdue
          </Tag>
        )}
      </div>
      <div className="next-step">
        <ArrowRight />
        {p.action}
      </div>
      <div className="split prospect-foot">
        <span title={'Assigned to ' + p.owner}>
          <Avatar name={p.owner} size={22} />
          {p.owner.split(' ')[0]}
        </span>
        <span title={'Enquiry ' + when(p.enquiry, true)}>
          <CalendarDays />
          {when(p.enquiry)}
        </span>
      </div>
      <div className="contact-note">Last contact · {when(p.contact)}</div>
      <div className="prospect-info">
        <b>{p.sport || 'No experience recorded'}</b>
        <small>{p.notes || 'No notes yet'}</small>
      </div>
    </>
  )
}
function Card({ p }: { p: Prospect }) {
  const { show } = useClub()
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: p.id })
  return (
    <button
      title={[p.sport, p.notes].filter(Boolean).join(' · ')}
      className={'prospect ' + (isDragging ? 'dragging' : '')}
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      onClick={() => show('prospect', p.id)}
      aria-label={'Edit ' + p.name}
    >
      <Face p={p} />
    </button>
  )
}
function Lane({ stage, items }: { stage: number; items: Prospect[] }) {
  const { show } = useClub()
  const { setNodeRef, isOver } = useDroppable({ id: stage })
  return (
    <section ref={setNodeRef} className={'lane ' + (isOver ? 'over' : '')}>
      <div className="lane-title">
        <i style={{ background: stageColors[stage] }} />
        {stages[stage]}
        <span>{items.length}</span>
        <button
          className="icon-btn ml-auto"
          aria-label={'Add to ' + stages[stage]}
          onClick={() => show('prospect', '', String(stage))}
        >
          <Plus />
        </button>
      </div>
      {items.map((p) => (
        <Card key={p.id} p={p} />
      ))}
      {!items.length && (
        <button className="dropzone" onClick={() => show('prospect', '', String(stage))}>
          + Add prospect
        </button>
      )}
    </section>
  )
}
function Board({ items }: { items: Prospect[] }) {
  const { s, patch, today } = useClub()
  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 220, tolerance: 8 } }),
  )
  const [current, setCurrent] = useState<Prospect>()
  function finish({ over }: DragEndEvent) {
    if (current && over && current.stage !== +over.id) {
      const p = prosStage(current, +over.id, today)
      if (!p.contact && p.stage === 1) p.contact = today
      patch(changes(s, p), p.name + ' moved to ' + stages[p.stage])
    }
    setCurrent(undefined)
  }
  return (
    <DndContext
      sensors={sensors}
      onDragStart={({ active }) => setCurrent(items.find((p) => p.id === active.id))}
      onDragEnd={finish}
      onDragCancel={() => setCurrent(undefined)}
    >
      <div className="board">
        {stages.map((st, i) => (
          <Lane key={st} stage={i} items={items.filter((p) => p.stage === i)} />
        ))}
      </div>
      <DragOverlay dropAnimation={null}>
        {current ? (
          <div className="prospect lifted">
            <Face p={current} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}
function Analytics({ items }: { items: Prospect[] }) {
  const { s, today } = useClub()
  const reached = stages.map((_, i) => items.filter((p) => p.stage >= i).length)
  const ratio = (n: number, d: number) => pct(n, d) + '%'
  const prev = s.year === 2027 ? [54, 44, 35, 31, 26, 23, 17] : [47, 38, 30, 27, 24, 20, 15]
  return (
    <div className="stack">
      <Summary
        values={[
          ['Enquiries', items.length],
          ['Training conversion', ratio(reached[3], items.length)],
          ['Member conversion', ratio(reached[5], items.length)],
          ['Active players', reached[6]],
        ]}
      />
      <div className="two">
        <Panel title="Conversion by stage">
          <Table
            heads={['Stage', 'Reached', 'From prior', 'Avg. time']}
            rows={stages.map((st, i) => {
              const durations = items.flatMap((p) =>
                p.history.flatMap((h, j) =>
                  h.stage === i ? [daysBetween(h.date, p.history[j + 1]?.date || today)] : [],
                ),
              )
              return [
                st,
                reached[i],
                i ? ratio(reached[i], reached[i - 1]) : '—',
                durations.length
                  ? (durations.reduce((a, b) => a + b, 0) / durations.length).toFixed(1) + ' days'
                  : '—',
              ]
            })}
          />
        </Panel>
        <Panel title="Year-on-year pipeline">
          <Plot
            data={['New', 'Contact', 'Invite', 'First', 'Regular', 'Joined', 'Active'].map(
              (label, i) => ({ label, value: reached[i], prev: prev[i] }),
            )}
            names={[s.year + ' selection', s.year - 1 + ' club total']}
            bar
            secondColor="#98b8fa"
            height={269}
          />
        </Panel>
      </div>
      <Panel title="Recruitment sources">
        <Table
          heads={['Source', 'Enquiries', 'First training', 'Registered', 'Active', 'Conversion']}
          rows={sources.map((name) => {
            const list = items.filter((p) => p.source === name)
            return [
              name,
              list.length,
              ...[3, 5, 6].map((i) => list.filter((p) => p.stage >= i).length),
              ratio(list.filter((p) => p.stage >= 5).length, list.length),
            ]
          })}
        />
      </Panel>
    </div>
  )
}
export default function Recruitment({ modal }: { modal?: boolean }) {
  const { s, sub, show, popup, today, go } = useClub()
  const [tab, setTab] = useState(sub === 'website' ? 1 : 0)
  const [q, search] = useState(''),
    [prog, program] = useState('All programs'),
    [source, setSource] = useState('All sources'),
    [owner, setOwner] = useState('All owners'),
    [late, onlyLate] = useState(sub === 'overdue')
  const [details, toggleDetails] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  if (modal && popup?.kind === 'stage') {
    const list = s.prospects.filter((p) => p.stage >= +popup.id)
    return (
      <Modal title={stages[+popup.id] + ' · ' + list.length}>
        <p className="mb-3">Prospects who reached this stage or progressed further.</p>
        <div className="rows">
          {list.map((p) => (
            <button className="row" key={p.id} onClick={() => show('prospect', p.id)}>
              <Person name={p.name} program={p.program} info={p.source} />
              <small className="ml-auto">{stages[p.stage]}</small>
              <ChevronRight />
            </button>
          ))}
        </div>
      </Modal>
    )
  }
  if (modal) return <ProspectForm />
  const items = s.prospects.filter(
    (p) =>
      (sub !== 'website' || p.web) &&
      (!late || overdue(p, today)) &&
      (prog === 'All programs' || p.program === prog) &&
      (source === 'All sources' || p.source === source) &&
      (owner === 'All owners' || p.owner === owner) &&
      (p.name + ' ' + p.email + ' ' + p.notes).toLowerCase().includes(q.toLowerCase()),
  )
  const num = s.prospects.filter((p) => overdue(p, today)).length
  function scroll(dir: number) {
    wrap.current?.scrollBy({ left: dir * 275, behavior: 'smooth' })
  }
  return (
    <div className="page">
      <Heading
        title="Recruitment"
        description={
          pipeline(s).length +
          ' open prospects · ' +
          s.prospects.filter((p) => p.stage >= 5).length +
          ' registered this season'
        }
      >
        <button className="btn primary" onClick={() => show('prospect')}>
          <Plus />
          Add prospect
        </button>
      </Heading>
      <Tabs options={['Pipeline', 'List view', 'Analytics']} value={tab} set={setTab} />
      <div className="split tools">
        <div className="actions">
          <Finder placeholder="Search prospects" value={q} set={search} />
          <Filter label="Program" options={['All programs', ...programs]} value={prog} set={program} />
          <Filter label="Source" options={['All sources', ...sources]} value={source} set={setSource} />
          <Filter label="Owner" options={['All owners', ...owners]} value={owner} set={setOwner} />
          <button
            className={'btn late ' + (late ? 'selected' : '')}
            aria-pressed={late}
            onClick={() => onlyLate(!late)}
          >
            <Clock3 />
            {num} overdue
          </button>
          {sub === 'website' && (
            <button className="btn" onClick={() => go(1)}>
              Website only ×
            </button>
          )}
        </div>
        {tab === 0 && (
          <div className="actions">
            <button
              className="btn compact"
              aria-pressed={details}
              onClick={() => toggleDetails(!details)}
            >
              <NotebookText />
              {details ? 'Hide notes' : 'Show notes'}
            </button>
            <button className="btn compact" aria-label="Scroll board left" onClick={() => scroll(-1)}>
              <ChevronLeft />
            </button>
            <button className="btn compact" aria-label="Scroll board right" onClick={() => scroll(1)}>
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      {tab === 2 ? (
        <Analytics items={items} />
      ) : !items.length ? (
        <Panel>
          <Empty>No matching prospects. Try changing your filters.</Empty>
        </Panel>
      ) : tab === 1 ? (
        <Panel>
          <Table
            heads={[
              'Prospect',
              'Stage',
              'Program',
              'Source',
              'Owner',
              'Enquiry',
              'Last contact',
              'Next action',
              'Sporting experience',
              'Notes',
            ]}
            rows={items.map((p) => [
              <button onClick={() => show('prospect', p.id)}>
                <Person name={p.name} program={p.program} />
              </button>,
              <Tag tone="blue">{stages[p.stage]}</Tag>,
              p.program,
              p.source,
              <Person small name={p.owner} />,
              when(p.enquiry),
              <span className={overdue(p, today) ? 'red' : ''}>{when(p.contact)}</span>,
              p.action,
              p.sport,
              p.notes,
            ])}
          />
        </Panel>
      ) : (
        <div className={'board-wrap ' + (details ? 'detailed' : '')} ref={wrap}>
          <Board items={items} />
        </div>
      )}
    </div>
  )
}
