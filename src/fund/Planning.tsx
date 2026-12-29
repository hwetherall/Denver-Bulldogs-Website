import { useState } from 'react'
import {
  Copy,
  Check,
  ChevronRight,
  Plus,
  Trash2,
  Gamepad2,
  Spade,
  Trophy,
  MountainSnow,
  PartyPopper,
  Flag,
  Footprints,
  Blocks,
  RotateCcw,
} from 'lucide-react'
import { Plot } from '../charts'
import { money, pct, when } from '../data'
import { useClub } from '../club'
import { Panel, Field, Fields, Table, Progress, Summary, Tabs, Modal } from '../ui'
import { useEvent, useFunds } from './store'
import { capacity, metrics } from './finance'
import {
  activeGuests,
  approved,
  duplicate,
  newEvent,
  newTicket,
  templates,
  type Costs,
  type Fund,
  type Ticket,
} from './model'

const numbers: Record<keyof Costs, string> = {
  fixed: 'Venue & fixed costs',
  lodging: 'Accommodation',
  food: 'Food & beverage',
  merch: 'Merchandise costs',
  transport: 'Transport subsidies',
  other: 'Other variable costs',
  contingency: 'Contingency',
  sponsors: 'Sponsorship revenue',
  sales: 'Merchandise revenue',
  donations: 'Donations',
}
export function NumberBox({
  label,
  value,
  onChange,
  min = 0,
  max = 1000000,
  unit = '$',
  step = 1,
}: {
  label: string
  value: number
  onChange: (n: number) => void
  min?: number
  max?: number
  unit?: string
  step?: number
}) {
  return (
    <label className="field">
      {label}
      {unit && ' (' + unit + ')'}
      <input
        type="number"
        min={min}
        max={max}
        step={step}
        required
        value={value || ''}
        placeholder="0"
        onChange={(e) => onChange(Math.min(max, Math.max(0, Math.round(+e.target.value / step) * step)))}
      />
    </label>
  )
}
export function PlanEditor({
  e,
  change,
  actual = false,
}: {
  e: Fund
  change: (v: Partial<Fund>) => void
  actual?: boolean
}) {
  const key = actual ? 'actual' : 'plan'
  const values = e[key]
  const field = (k: keyof Costs, per = false) => (
    <NumberBox
      key={k}
      label={numbers[k]}
      unit={k === 'contingency' ? '%' : per && !actual ? '$/guest' : '$'}
      value={values[k]}
      max={k === 'contingency' ? 100 : undefined}
      onChange={(v) => change({ [key]: { ...values, [k]: v } })}
    />
  )
  return (
    <div className="form-grid">
      {!actual && (
        <>
          <NumberBox
            label="Attendees"
            unit=""
            value={e.planned}
            min={1}
            max={capacity(e)}
            onChange={(planned) => change({ planned })}
          />
          <NumberBox label="Fundraising goal" value={e.goal} onChange={(goal) => change({ goal })} />
          {e.tickets.map((t, i) => (
            <NumberBox
              key={t.id}
              label={t.name + ' price'}
              value={t.price}
              onChange={(price) =>
                change({ tickets: e.tickets.map((x, j) => (i === j ? { ...x, price } : x)) })
              }
            />
          ))}
          {field('sponsors')}
        </>
      )}
      {field('sales')}
      {field('donations')}
      <h3 className="span-all">Expenses</h3>
      {field('fixed')}
      {field('lodging')}
      {field('transport')}
      {field('food', true)}
      {field('merch', true)}
      {field('other', true)}
      {!actual && field('contingency')}
    </div>
  )
}
const outputs = (e: Fund, planned: boolean) => {
  const m = metrics(e, planned)
  return {
    'Gross ticket revenue': money(m.ticket),
    'Sponsorship revenue': money(m.sponsor),
    'Merchandise revenue': money((planned ? e.plan : e.actual).sales),
    Donations: money((planned ? e.plan : e.actual).donations),
    'Gross revenue': money(m.gross),
    'Fixed costs': money(m.fixed),
    'Variable costs': money(m.variable),
    Contingency: money(m.expense - m.fixed - m.variable),
    'Total expenses': money(m.expense),
    'Net profit': money(m.net),
    'Break-even attendance': m.breakEven ?? 'Above capacity',
    'Profit per attendee': money(m.perPerson),
    'Revenue per volunteer hour': money(m.perHour),
  }
}
export function Financials({ initial = 0 }: { initial?: number } = {}) {
  const { event: e, save } = useEvent()
  const [tab, set] = useState(initial)
  const [draft, update] = useState(e)
  const actual = tab === 2
  const termsChanged = e.type === 1 && JSON.stringify(draft.tickets) !== JSON.stringify(e.tickets)
  const x = metrics(e),
    plan = metrics(draft, true)
  const budgetEntries = Object.entries(outputs(e, true))
  const values = Object.values(outputs(e, false))
  const change = (v: Partial<Fund>) => update({ ...draft, ...v })
  function select(n: number) {
    set(n)
    update(e)
  }
  return (
    <div className="stack">
      <Tabs
        options={['Budget vs actual', 'Profit calculator', 'Record actuals']}
        value={tab}
        set={select}
      />
      {!tab ? (
        <>
          <Summary
            values={[
              ['Gross revenue', money(x.gross)],
              ['Expenses', money(x.expense)],
              ['Net profit', money(x.net)],
              ['Break-even attendance', x.breakEven ?? 'Above capacity'],
            ]}
          />
          <Panel
            title="Financial performance"
            actions={
              <button className="btn primary compact" onClick={() => select(1)}>
                Model scenarios
              </button>
            }
          >
            <Table
              heads={['Measure', 'Budget', 'Actual to date']}
              rows={budgetEntries.map(([label, value], i) => [label, value, <b>{values[i]}</b>])}
            />
          </Panel>
        </>
      ) : (
        <>
          <div className="two items-start">
            <Panel
              title={actual ? 'Actual receipts and costs' : 'Financial planning'}
              actions={
                <button className="link" onClick={() => update(e)}>
                  <RotateCcw />
                  Reset inputs
                </button>
              }
            >
              <div className="stack">
                <small>
                  {actual
                    ? 'Enter totals paid to date. Ticket receipts and sponsor contributions come from their registers.'
                    : 'Change assumptions to compare outcomes. Saving applies new prices to future registrations only.'}
                </small>
                <PlanEditor e={draft} change={change} actual={actual} />
                {termsChanged && (
                  <small className="amber">
                    Changing admission prices requires renewed approval and closes public registration.
                  </small>
                )}
                <button
                  className="btn primary"
                  disabled={!actual && !draft.planned}
                  onClick={() => {
                    save(
                      actual
                        ? { actual: draft.actual }
                        : {
                            tickets: draft.tickets,
                            plan: draft.plan,
                            planned: draft.planned,
                            goal: draft.goal,
                            ...(termsChanged ? { approval: '', published: false } : {}),
                          },
                      actual ? 'Financials recorded' : 'Budget and prices saved',
                    )
                    select(0)
                  }}
                >
                  {actual ? 'Save actuals' : 'Save plan & prices'}
                </button>
              </div>
            </Panel>
            <div className="stack live-forecast">
              <Panel title={actual ? 'Actual results' : 'Projected fundraising profit'}>
                <div className="stack">
                  <h1>{money(metrics(draft, !actual).net)}</h1>
                  {!actual && (
                    <div>
                      <Progress value={pct(plan.net, draft.goal)} />
                      <small>
                        {pct(plan.net, draft.goal)}% of {money(draft.goal)} target · {draft.planned}{' '}
                        guests
                      </small>
                      <input
                        aria-label="Model attendance"
                        type="range"
                        className="attendance-range"
                        min="1"
                        max={capacity(e)}
                        value={draft.planned}
                        onChange={(v) => change({ planned: +v.target.value })}
                      />
                    </div>
                  )}
                  <Fields
                    pairs={Object.entries(outputs(draft, !actual)).filter((_, i) =>
                      [4, 5, 6, 8, 10, 11, 12].includes(i),
                    )}
                  />
                </div>
              </Panel>
              {!actual && (
                <Panel title="Attendance scenarios">
                  <Table
                    heads={['Scenario', 'Guests', 'Gross', 'Profit']}
                    rows={['Conservative', 'Base case', 'Optimistic'].map((name, i) => {
                      const n = [
                          Math.max(1, Math.floor(0.75 * e.planned)),
                          e.planned,
                          Math.min(capacity(e), Math.ceil(e.planned * 1.25)),
                        ][i],
                        v = metrics(draft, true, n)
                      return [
                        <button className="link" onClick={() => change({ planned: Math.max(1, n) })}>
                          {name}
                        </button>,
                        n,
                        money(v.gross),
                        money(v.net),
                      ]
                    })}
                  />
                </Panel>
              )}
              {!actual && (
                <Panel title="Profit by attendance">
                  <Plot
                    height={145}
                    dollars
                    names={['Projected profit']}
                    data={Array.from(
                      new Set(Array.from({ length: 7 }, (_, i) => Math.round((i * capacity(e)) / 6))),
                    ).map((n) => ({ label: String(n), value: metrics(draft, true, n).net }))}
                  />
                  <small className="mt-2">Number of attendees · Maximum {capacity(e)}</small>
                </Panel>
              )}
              <small>
                {actual
                  ? 'Reported per-person metrics use confirmed attendance commitments.'
                  : 'Scenarios use 75%, 100% and 125% of saved attendance, capped at capacity. Projected receipts use list prices and the current ticket mix, subject to each ticket limit. Contingency applies to all costs. Sponsorship, donations and merchandise sales are held constant.'}
              </small>
            </div>
          </div>
        </>
      )}
      <small>
        Illustrative USD amounts only. This event ledger is separate from the club cash balance.
      </small>
    </div>
  )
}
export function TicketsEditor({ e, change }: { e: Fund; change: (v: Partial<Fund>) => void }) {
  function edit(i: number, v: Partial<Ticket>) {
    change({ tickets: e.tickets.map((t, j) => (i === j ? { ...t, ...v } : t)) })
  }
  return (
    <div className="stack">
      {e.tickets.map((t, i) => (
        <div key={t.id} className="sub-panel form-grid">
          <div className="split span-all">
            <b>Ticket {i + 1}</b>
            {i > 0 && !e.guests.some((g) => g.ticket === t.id) && (
              <button
                type="button"
                className="link red"
                onClick={() => change({ tickets: e.tickets.filter((x) => x.id !== t.id) })}
              >
                <Trash2 />
                Remove
              </button>
            )}
          </div>
          <Field
            label="Ticket name"
            required
            value={t.name}
            onChange={(v) => edit(i, { name: v.target.value })}
          />
          <NumberBox
            label="Capacity"
            unit=""
            value={t.cap}
            max={e.type === 0 && i === 0 ? 64 : 2000}
            min={Math.max(1, activeGuests(e).filter((g) => g.ticket === t.id).length)}
            onChange={(cap) => edit(i, { cap })}
          />
          <NumberBox label="Standard price" value={t.price} onChange={(price) => edit(i, { price })} />
          <NumberBox
            label="Early-bird price"
            max={t.price}
            value={t.early}
            onChange={(early) => edit(i, { early })}
          />
          <Field
            label="Early-bird end (optional)"
            type="date"
            max={e.date}
            value={t.until}
            onChange={(v) => edit(i, { until: v.target.value })}
          />
          <Field
            label="Inclusions"
            value={t.details}
            onChange={(v) => edit(i, { details: v.target.value })}
          />
        </div>
      ))}
      <button
        type="button"
        className="btn"
        onClick={() => change({ tickets: [...e.tickets, newTicket('New ticket', 25, e.capacity)] })}
      >
        <Plus />
        Add ticket type
      </button>
      <div className="two">
        <Field
          label="Promo code"
          value={e.code}
          onChange={(v) => change({ code: v.target.value.toUpperCase().trim() })}
        />
        <NumberBox
          label="Discount"
          max={100}
          unit="%"
          value={e.discount}
          onChange={(discount) => change({ discount })}
        />
      </div>
      <small>Complimentary tickets can be issued by the organiser during registration.</small>
    </div>
  )
}
export function Wizard() {
  const { popup, close } = useClub()
  const { events, year, update, open } = useFunds()
  const original = events.find((x) => x.id === popup?.id)
  const source = events.find((x) => x.id === popup?.extra)
  const [e, set] = useState(() => original ?? (source ? duplicate(source, year) : newEvent(0, year)))
  const [step, stepTo] = useState(original || source ? 1 : 0)
  const [error, err] = useState('')
  function change(part: Partial<Fund>) {
    set({ ...e, ...part })
    err('')
  }
  const steps = [
    'Template',
    'Event details',
    'Ticketing',
    'Budget',
    'Sponsors & volunteers',
    'Publication',
  ]
  function validate() {
    if (
      step === 1 &&
      (!e.title.trim() ||
        !e.place.trim() ||
        !e.description.trim() ||
        !e.date ||
        !e.time ||
        e.end < e.date ||
        e.capacity < Math.max(1, activeGuests(e).length))
    )
      return 'Check the name, venue, description, dates and guest limit.'
    if (step === 1 && e.type === 0 && e.capacity < 64)
      return 'Allow at least 64 places for the tournament.'
    if (
      step === 2 &&
      e.tickets.some(
        (t, i) =>
          !t.name.trim() ||
          t.cap < Math.max(1, activeGuests(e).filter((g) => g.ticket === t.id).length) ||
          (t.until && (t.early > t.price || t.until > e.date)) ||
          (e.type === 0 && i === 0 && t.cap !== 64),
      )
    )
      return 'Check ticket names, capacity and early-bird pricing. Gaming draws require 64 competitors.'
    if (step === 3 && (e.planned < 1 || e.planned > capacity(e)))
      return 'Set the planned attendance within the ticket capacity.'
    if (
      step === 4 &&
      (e.shifts.some((x) => !x.job.trim() || !x.hours) || e.sponsors.some((x) => !x.name.trim()))
    )
      return 'Complete the sponsor names, volunteer roles and hours.'
    return ''
  }
  const locked =
    e.type === 1 &&
    (!approved(e) ||
      (original &&
        (original.description !== e.description ||
          original.place !== e.place ||
          original.date !== e.date ||
          original.capacity !== e.capacity ||
          JSON.stringify(original.tickets) !== JSON.stringify(e.tickets))))
  function finish(published: boolean) {
    const next = { ...e, published: published && !locked, approval: locked ? '' : e.approval }
    update(next, original ? 'Event updated' : published ? 'Event published' : 'Draft saved')
    close()
    open(e.id)
  }
  return (
    <Modal title={original ? 'Edit event' : source ? 'Duplicate event' : 'Create event'} wide>
      <div className="stack">
        <div className="split">
          <h3>{steps[step]}</h3>
          <small>Step {step + 1} of 6</small>
        </div>
        <Progress value={((step + 1) / 6) * 100} />
        {step === 0 && (
          <div className="template-grid">
            {templates.map((label, i) => {
              const Icon = [
                Gamepad2,
                Spade,
                Trophy,
                MountainSnow,
                PartyPopper,
                Flag,
                Footprints,
                Blocks,
              ][i]
              return (
                <button
                  className={e.type === i ? 'chosen' : ''}
                  key={label}
                  onClick={() => set(newEvent(i, year))}
                >
                  <Icon />
                  {label}
                  {e.type === i && <Check />}
                </button>
              )
            })}
          </div>
        )}
        {step === 1 && (
          <div className="form-grid">
            <Field
              label="Event name"
              value={e.title}
              full
              onChange={(v) => change({ title: v.target.value })}
            />
            <Field
              label="Location"
              full
              value={e.place}
              onChange={(v) => change({ place: v.target.value })}
            />
            <Field
              label="Start date"
              type="date"
              value={e.date}
              onChange={(v) =>
                change({
                  date: v.target.value,
                  end: e.end === e.date || e.end < v.target.value ? v.target.value : e.end,
                })
              }
            />
            <Field
              label="End date"
              min={e.date}
              type="date"
              value={e.end}
              onChange={(v) => change({ end: v.target.value })}
            />
            <Field
              label="Start time"
              type="time"
              value={e.time}
              onChange={(v) => change({ time: v.target.value })}
            />
            <NumberBox
              label="Event capacity"
              unit=""
              value={e.capacity}
              max={e.type === 1 ? 60 : 2000}
              onChange={(capacity) => change({ capacity })}
            />
            {e.type === 3 && (
              <Field
                label="Accommodation arrangements"
                full
                value={e.accommodation}
                onChange={(v) => change({ accommodation: v.target.value })}
              />
            )}
            <label className="field span-all">
              Public description
              <textarea
                rows={3}
                value={e.description}
                onChange={(v) => change({ description: v.target.value })}
              />
            </label>
            {source && (
              <small className="span-all">
                Copied budget, ticket types, timeline, checklist and staffing needs. Participants,
                approvals, assignments and receipts start fresh.
              </small>
            )}
          </div>
        )}
        {step === 2 && <TicketsEditor e={e} change={change} />}
        {step === 3 && <PlanEditor e={e} change={change} />}
        {step === 4 && (
          <>
            <div className="split">
              <b>Sponsorship</b>
              <button
                className="link"
                onClick={() =>
                  change({
                    sponsors: [...e.sponsors, { name: '', placement: 'Presenting partner', amount: 0 }],
                  })
                }
              >
                <Plus />
                Add sponsor
              </button>
            </div>
            {e.sponsors.map((sp, i) => (
              <div className="two" key={i}>
                <Field
                  label="Business"
                  value={sp.name}
                  onChange={(v) =>
                    change({
                      sponsors: e.sponsors.map((x, j) =>
                        i === j ? { ...sp, name: v.target.value } : x,
                      ),
                    })
                  }
                />
                <NumberBox
                  label="Contribution"
                  value={sp.amount}
                  onChange={(amount) =>
                    change({ sponsors: e.sponsors.map((x, j) => (i === j ? { ...sp, amount } : x)) })
                  }
                />
              </div>
            ))}
            <div className="split">
              <b>Volunteer requirements</b>
              <button
                className="link"
                onClick={() =>
                  change({ shifts: [...e.shifts, { name: 'Unassigned', job: '', hours: 4 }] })
                }
              >
                <Plus />
                Add role
              </button>
            </div>
            {e.shifts.map((shift, i) => (
              <div className="form-grid" key={i}>
                <Field
                  label="Role"
                  value={shift.job}
                  onChange={(v) =>
                    change({
                      shifts: e.shifts.map((x, j) => (i === j ? { ...x, job: v.target.value } : x)),
                    })
                  }
                />
                <NumberBox
                  label="Hours"
                  unit=""
                  value={shift.hours}
                  onChange={(hours) =>
                    change({ shifts: e.shifts.map((x, j) => (i === j ? { ...x, hours } : x)) })
                  }
                />
              </div>
            ))}
            <small>Assign people and placements in the event workspace.</small>
          </>
        )}
        {step === 5 && (
          <>
            <h2>{e.title}</h2>
            <Fields
              pairs={[
                ['Template', templates[e.type]],
                ['Date', when(e.date, true)],
                ['Venue', e.place],
                ['Ticket types', e.tickets.length],
                ['Guest limit', e.capacity],
                ['Projected profit', money(metrics(e, true).net)],
              ]}
            />
            {locked && (
              <div className="banner amber">
                Save as draft. Complete compliance review and organiser approval before opening
                registration.
              </div>
            )}
          </>
        )}
        {error && (
          <div className="red" role="alert">
            {error}
          </div>
        )}
        <div className="submit-row split">
          <button
            className="btn"
            onClick={() => {
              err('')
              if (step > (original || source ? 1 : 0)) stepTo(step - 1)
              else close()
            }}
          >
            {step > (original || source ? 1 : 0) ? 'Back' : 'Cancel'}
          </button>
          {step < 5 ? (
            <button
              className="btn primary"
              onClick={(ev) => {
                const error = validate()
                if (error) {
                  err(error)
                  return
                }
                if (step === 2) change({ planned: Math.min(e.planned, capacity(e)) })
                stepTo(step + 1)
                ev.currentTarget.closest('[role=dialog]')?.scrollTo(0, 0)
              }}
            >
              Continue
              <ChevronRight />
            </button>
          ) : (
            <div className="actions">
              <button className="btn" onClick={() => finish(false)}>
                Save draft
              </button>
              {!locked && (
                <button className="btn primary" onClick={() => finish(true)}>
                  {original?.published ? 'Save changes' : 'Publish event'}
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
export function Copies() {
  const { events } = useFunds(),
    { show } = useClub()
  return (
    <Modal title="Event playbooks">
      <p>Reuse a previous event’s operating plan and start a new guest list.</p>
      <div className="rows">
        {events.toReversed().map((e) => (
          <button key={e.id} className="row" onClick={() => show('fund-create', '', e.id)}>
            <Copy />
            <span>
              {e.title}
              <small>
                {templates[e.type]} · {when(e.date, true)}
              </small>
            </span>
            <ChevronRight className="ml-auto" />
          </button>
        ))}
      </div>
    </Modal>
  )
}
