import { useState } from 'react'
import {
  Plus,
  Trash2,
  Clock3,
  ShieldCheck,
  Pencil,
  ExternalLink,
  ChevronRight,
  Copy,
} from 'lucide-react'
import { useClub } from '../club'
import { money, owners, daysBetween, offset, timeLabel, when } from '../data'
import { Panel, CheckList, Table, Filter, Field, formValues, Tag } from '../ui'
import { useEvent } from './store'
import { activeGuests, approved, hours, sponsorTotal } from './model'
import { metrics } from './finance'
import { disclaimer } from './Poker'
import { Share } from './Public'
import { Sponsors } from './Artwork'
function Checklist({ risk = false }: { risk?: boolean }) {
  const { event: e, save } = useEvent()
  const items = risk ? e.risks : e.checklist
  const [text, set] = useState('')
  function update(list: typeof items) {
    save(
      risk
        ? { risks: list, ...(e.type === 1 ? { approval: '', published: false } : {}) }
        : { checklist: list },
    )
  }
  return (
    <Panel
      title={
        risk ? 'Compliance checklist' : e.type === 0 ? 'Operations & equipment' : 'Operations checklist'
      }
      actions={
        <Tag>
          {items.filter((x) => x.done).length} / {items.length}
        </Tag>
      }
    >
      <CheckList items={items} onChange={update} />
      <form
        className="flex gap-2 mt-4"
        onSubmit={(ev) => {
          ev.preventDefault()
          if (text.trim()) {
            update([...items, { name: text, done: false }])
            set('')
          }
        }}
      >
        <label className="finder grow">
          <input
            value={text}
            onChange={(ev) => set(ev.target.value)}
            placeholder="Add checklist item"
            required
          />
        </label>
        <button className="btn">
          <Plus />
          Add
        </button>
      </form>
    </Panel>
  )
}
export function Operations() {
  const { event: e, save } = useEvent()
  const [editing, edit] = useState(-1)
  return (
    <div className="two items-start">
      <Panel title="Event itinerary">
        <div className="rows">
          {e.timeline.map((x, i) => (
            <div className="row" key={i}>
              <Clock3 />
              <div className="grow">
                <b>{x.name}</b>
                <small>
                  {when(offset(e.date, x.day))} · {timeLabel(x.time)}
                </small>
              </div>
              <button className="icon-btn" aria-label={'Edit ' + x.name} onClick={() => edit(i)}>
                <Pencil />
              </button>
              <button
                className="icon-btn"
                aria-label={'Remove ' + x.name}
                onClick={() => {
                  save({ timeline: e.timeline.filter((_, j) => i !== j) })
                  edit(-1)
                }}
              >
                <Trash2 />
              </button>
            </div>
          ))}
        </div>
        <form
          className="form-grid mt-6"
          key={editing}
          onSubmit={(ev) => {
            ev.preventDefault()
            const v = formValues(ev.currentTarget)
            const item = { name: v.name, day: daysBetween(e.date, v.date), time: v.time }
            save(
              {
                timeline: [...e.timeline.filter((_, j) => editing !== j), item].sort(
                  (a, b) => a.day - b.day || a.time.localeCompare(b.time),
                ),
              },
              'Itinerary updated',
            )
            edit(-1)
            ev.currentTarget.reset()
          }}
        >
          <Field label="Activity" full required name="name" defaultValue={e.timeline[editing]?.name} />
          <Field
            type="date"
            label="Date"
            name="date"
            required
            defaultValue={offset(e.date, e.timeline[editing]?.day || 0)}
          />
          <Field
            label="Time"
            type="time"
            required
            name="time"
            defaultValue={e.timeline[editing]?.time || e.time}
          />
          <button className="btn primary span-all">
            {editing < 0 ? 'Add activity' : 'Save activity'}
          </button>
        </form>
      </Panel>
      <Checklist />
    </div>
  )
}
export function Compliance() {
  const { event: e, save, organiser, today } = useEvent(),
    { user } = useClub()
  const done = e.risks.every((x) => x.done)
  return (
    <div className="two items-start">
      <fieldset disabled={!organiser} className="min-w-0">
        <Checklist risk />
      </fieldset>
      <Panel
        title="Organiser approval"
        actions={<Tag tone={e.approval ? 'green' : 'amber'}>{e.approval ? 'Approved' : 'Pending'}</Tag>}
      >
        <div className="stack">
          {e.type === 1 && (
            <>
              <div className="banner amber">{disclaimer}</div>
              <p>
                Confirm the format has been reviewed externally before approving it. This demo records a
                decision and does not establish legal compliance.
              </p>
            </>
          )}
          {!organiser ? (
            <p>Only a council organiser can approve an event.</p>
          ) : e.approval ? (
            <>
              <p>Approved by {e.approval}</p>
              <button
                className="btn primary"
                onClick={() =>
                  save(
                    { published: !e.published },
                    e.published ? 'Registration closed' : 'Registration opened',
                  )
                }
              >
                {e.published ? 'Close registration' : 'Open registration'}
              </button>
              <button
                className="btn"
                onClick={() => save({ published: false, approval: '' }, 'Approval withdrawn')}
              >
                Withdraw approval
              </button>
            </>
          ) : (
            <>
              <button
                className="btn primary"
                disabled={!done}
                onClick={() => save({ approval: user + ' · ' + when(today, true) }, 'Format approved')}
              >
                <ShieldCheck />
                Approve event format
              </button>
              {!done && <small>Complete the checklist to enable approval.</small>}
            </>
          )}
        </div>
      </Panel>
    </div>
  )
}
export function Volunteers() {
  const { event: e, save } = useEvent(),
    { s } = useClub()
  const people = ['Unassigned', ...new Set([...owners, ...s.members.map((m) => m.name)])]
  return (
    <div className="stack">
      <Panel title="Volunteer assignments" actions={<Tag tone="blue">{hours(e)} hours</Tag>}>
        <Table
          heads={['Role', 'Assigned to', 'Hours', '']}
          rows={e.shifts.map((x, i) => [
            x.job,
            <Filter
              small
              label={x.job}
              options={people}
              value={x.name}
              set={(name) =>
                save(
                  { shifts: e.shifts.map((a, j) => (i === j ? { ...a, name } : a)) },
                  'Volunteer assigned',
                )
              }
            />,
            x.hours,
            <button
              aria-label={'Remove ' + x.job}
              className="icon-btn"
              onClick={() => save({ shifts: e.shifts.filter((_, j) => i !== j) })}
            >
              <Trash2 />
            </button>,
          ])}
        />
      </Panel>
      <Panel title="New shift">
        <form
          className="inline-form"
          onSubmit={(ev) => {
            ev.preventDefault()
            const v = formValues(ev.currentTarget)
            save({ shifts: [...e.shifts, { name: v.name, job: v.job, hours: +v.hours }] }, 'Shift added')
            ev.currentTarget.reset()
          }}
        >
          <Field name="job" required label="Role or station" />
          <Field name="name" label="Volunteer" options={people} />
          <Field type="number" min={1} required label="Hours" name="hours" defaultValue="4" />
          <button className="btn primary">Add shift</button>
        </form>
      </Panel>
    </div>
  )
}
export function Partners() {
  const { event: e, save } = useEvent()
  const [i, edit] = useState(-1)
  const current = e.sponsors[i]
  return (
    <div className="stack">
      <Panel
        title="Sponsorship & placement"
        actions={<Tag tone="green">{money(sponsorTotal(e))} contributed</Tag>}
      >
        <Table
          heads={['Partner', 'Placement', 'Contribution', '']}
          rows={e.sponsors.map((x, j) => [
            x.name,
            x.placement,
            money(x.amount),
            <div className="actions">
              <button className="link" onClick={() => edit(j)}>
                Edit
              </button>
              <button
                className="icon-btn"
                aria-label={'Remove ' + x.name}
                onClick={() => {
                  save({ sponsors: e.sponsors.filter((_, k) => j !== k) })
                  edit(-1)
                }}
              >
                <Trash2 />
              </button>
            </div>,
          ])}
        />
      </Panel>
      <Panel title={current ? 'Edit sponsor' : 'Add a sponsor'}>
        <form
          className="inline-form"
          key={i}
          onSubmit={(ev) => {
            ev.preventDefault()
            const v = formValues(ev.currentTarget)
            const partner = { name: v.name, placement: v.placement, amount: +v.amount }
            save(
              {
                sponsors: current
                  ? e.sponsors.map((x, j) => (i === j ? partner : x))
                  : [...e.sponsors, partner],
              },
              'Sponsor saved',
            )
            edit(-1)
            ev.currentTarget.reset()
          }}
        >
          <Field name="name" label="Business" required defaultValue={current?.name} />
          <Field
            name="placement"
            required
            label="Placement"
            defaultValue={current?.placement}
            placeholder={e.type === 1 ? 'Corporate table' : 'Venue signage'}
          />
          <Field
            label="Received ($)"
            name="amount"
            type="number"
            min={0}
            required
            defaultValue={current?.amount}
          />
          <button className="btn primary">{current ? 'Save changes' : 'Add sponsor'}</button>
        </form>
      </Panel>
      <Panel title="Public recognition">
        <Sponsors e={e} />
      </Panel>
    </div>
  )
}
export function Marketing() {
  const { event: e, save, publicUrl, organiser, open } = useEvent()
  const { toast } = useClub()
  const [text, set] = useState(
    e.marketing || [e.title + ' · ' + when(e.date, true), e.description, publicUrl(e.id)].join('\n\n'),
  )
  return (
    <div className="two items-start">
      <Panel
        title="Public registration"
        actions={<Tag tone={e.published ? 'green' : 'gray'}>{e.published ? 'Published' : 'Closed'}</Tag>}
      >
        <div className="stack">
          <p>Share the local landing page. Registrations are stored on this browser only.</p>
          <div className="actions">
            <Share copy />
            <a className="btn" href={publicUrl(e.id)} target="_blank" rel="noreferrer">
              Preview
              <ExternalLink />
            </a>
          </div>
          {organiser &&
            (!approved(e) ? (
              <button className="btn" onClick={() => open(e.id, 'risk')}>
                Review compliance
                <ChevronRight />
              </button>
            ) : (
              <button
                className="btn primary"
                onClick={() =>
                  save(
                    { published: !e.published },
                    e.published ? 'Registration closed' : 'Registration opened',
                  )
                }
              >
                {e.published ? 'Close registration' : 'Open registration'}
              </button>
            ))}
        </div>
      </Panel>
      <Panel title="Social post">
        <div className="stack">
          <textarea
            aria-label="Social post"
            rows={9}
            value={text}
            onChange={(ev) => set(ev.target.value)}
          />
          <div className="actions">
            <button
              className="btn primary"
              onClick={() => save({ marketing: text }, 'Post saved locally')}
            >
              Save draft
            </button>
            <button
              className="btn"
              onClick={async () => {
                try {
                  await navigator.clipboard.writeText(text)
                  toast('Post copied')
                } catch {
                  toast('Select the draft to copy it manually')
                }
              }}
            >
              <Copy />
              Copy post
            </button>
          </div>
        </div>
      </Panel>
    </div>
  )
}
export function Review() {
  const { event: e, save } = useEvent(),
    { show } = useClub()
  const result = metrics(e)
  return (
    <Panel
      title="Post-event review"
      actions={
        <button className="btn compact" onClick={() => show('fund-create', '', e.id)}>
          <Copy />
          Duplicate event
        </button>
      }
    >
      <form
        className="form-grid"
        onSubmit={(ev) => {
          ev.preventDefault()
          save({ review: formValues(ev.currentTarget) }, 'Review saved')
        }}
      >
        <Field
          label="Net financial result ($)"
          type="number"
          name="profit"
          defaultValue={e.review.profit || result.net}
        />
        <Field
          label="Attendance"
          name="attendance"
          type="number"
          min={0}
          defaultValue={e.review.attendance || activeGuests(e).filter((x) => x.checked).length}
        />
        <Field
          label="Satisfaction (out of 5)"
          name="satisfaction"
          type="number"
          min={0}
          max={5}
          step=".1"
          defaultValue={e.review.satisfaction}
        />
        <Field
          label="Volunteer workload (hours)"
          type="number"
          min={0}
          name="hours"
          defaultValue={e.review.hours || hours(e)}
        />
        {Object.entries({
          challenges: 'Operational challenges',
          lessons: 'Lessons learned',
          recommendations: 'Recommendations for next year',
        }).map(([key, label]) => (
          <label key={key} className="field span-all">
            {label}
            <textarea name={key} rows={3} defaultValue={e.review[key]} />
          </label>
        ))}
        <button className="btn primary">Save review</button>
      </form>
    </Panel>
  )
}
