import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import {
  Check,
  Plus,
  Ticket as TicketIcon,
  QrCode,
  ShieldCheck,
  LockKeyhole,
  Settings2,
} from 'lucide-react'
import { money, uid, when } from '../data'
import { useClub } from '../club'
import {
  Empty,
  Field,
  Fields,
  Filter,
  Finder,
  formValues,
  Modal,
  Panel,
  Summary,
  Table,
  Tag,
} from '../ui'
import { useEvent } from './store'
import {
  activeGuests,
  admitted,
  emptyGuest,
  isFull,
  isOpen,
  nationList,
  type Guest,
  type Fund,
  type Ticket,
} from './model'
import { RideFields, rideChoices } from './Alpine'
import { TicketsEditor } from './Planning'
export const price = (t: Ticket, today: string) =>
  t.until && today <= t.until ? Math.min(t.price, t.early) : t.price
export function Pass({ e, g }: { e: Fund; g: Guest }) {
  return (
    <div className="ticket-pass">
      <div>
        <b>{e.title}</b>
        <small>
          {when(e.date, true)} · {e.place}
        </small>
      </div>
      {admitted(g) ? (
        <div className="qr">
          <QRCodeSVG size={148} value={'bulldogs:' + e.id + ':' + g.id} />
        </div>
      ) : (
        <TicketIcon />
      )}
      <h2>{g.name}</h2>
      <span>
        {e.tickets.find((t) => t.id === g.ticket)?.name} {g.team && ' · ' + g.team}
      </span>
      <Tag tone={g.paid === 'Paid' ? 'green' : 'amber'}>
        {g.paid} · {money(g.amount)}
      </Tag>
      <small>
        {admitted(g) ? 'Demo ticket' : 'Reference'} · {g.id}
      </small>
    </div>
  )
}
function nextSeat(e: Fund, g: Guest) {
  if (e.type !== 1 || !admitted(g)) return g
  const active = activeGuests(e).filter((x) => !x.out)
  for (let i = 0; i < 60; i++) {
    const table = (i % 6) + 1,
      seat = Math.floor(i / 6) + 1
    if (!active.some((p) => p.seat === seat && p.table === table)) return { ...g, table, seat }
  }
  return g
}
export function Register({
  initial = '',
  onFinish,
}: {
  initial?: string
  onFinish: (g: Guest) => void
}) {
  const { event: e, today, save, organiser } = useEvent()
  const { s, patch } = useClub()
  const [ticket, setTicket] = useState(initial || e.tickets[0].id)
  const [code, promo] = useState(''),
    [payment, pay] = useState('Paid'),
    [error, err] = useState(''),
    [ride, chooseRide] = useState(rideChoices[0])
  const t = e.tickets.find((x) => x.id === ticket) || e.tickets[0],
    full = isFull(e, t)
  const disc = code.trim() && code.trim().toUpperCase() === e.code ? e.discount : 0
  const amount =
    payment === 'Complimentary' && !full ? 0 : Math.round((price(t, today) * (100 - disc)) / 100)
  const player = e.type === 0 && t === e.tickets[0],
    ski = e.type === 3
  const available = nationList.filter((n) => !e.guests.some((g) => g.team === n && admitted(g)))
  const published = isOpen(e, today)
  return (
    <form
      className="form-grid"
      onSubmit={(ev) => {
        ev.preventDefault()
        const v = formValues(ev.currentTarget)
        if (!published && !organiser) return
        if (!v.name.trim() || !v.email.trim() || (ski && !v.contact.trim()))
          return err('Complete all required details.')
        if (code.trim() && code.trim().toUpperCase() !== e.code)
          return err('This promotion code is not valid.')
        if (
          e.guests.some(
            (x) =>
              x.email.toLowerCase() === v.email.toLowerCase() && (admitted(x) || x.paid === 'Waitlist'),
          )
        )
          return err('This email is already registered for this event.')
        if (player && !available.includes(v.team)) return err('Choose an available nation.')
        let g = nextSeat(e, {
          ...emptyGuest(),
          name: v.name,
          email: v.email.toLowerCase(),
          ticket: t.id,
          paid: full ? 'Waitlist' : (payment as Guest['paid']),
          amount,
          team: v.team || '',
          diet: v.diet || '',
          size: v.size || '',
          ability: v.ability || '',
          contact: v.contact || '',
          ride: ride === rideChoices[1] ? 'request' : '',
        })
        const rides =
          ski && !full && ride === rideChoices[2]
            ? [
                ...e.rides,
                {
                  id: uid(),
                  driver: g.name,
                  from: v.from,
                  departure: v.departure,
                  arrival: v.arrival,
                  seats: +v.seats,
                },
              ]
            : e.rides
        save({ guests: [g, ...e.guests], rides })
        if (!organiser && !full && s.year === +today.slice(0, 4))
          patch({ registrations: s.registrations + 1 })
        onFinish(g)
      }}
    >
      <label className="field span-all">
        Ticket type
        <select value={ticket} onChange={(ev) => setTicket(ev.target.value)}>
          {e.tickets.map((x) => (
            <option key={x.id} value={x.id}>
              {x.name} · {money(price(x, today))}
              {isFull(e, x) ? ' · Waitlist' : ''}
            </option>
          ))}
        </select>
      </label>
      <Field label="Full name" name="name" required />
      <Field label="Email" type="email" name="email" required />
      {player && <Field label="National team" name="team" options={available} full required />}
      {ski && (
        <>
          <Field
            label="Mountain ability"
            name="ability"
            options={[
              'Non-skier',
              'Ski · Beginner',
              'Ski · Intermediate',
              'Ski · Advanced',
              'Snowboard · Beginner',
              'Snowboard · Intermediate',
              'Snowboard · Advanced',
            ]}
          />
          <Field
            label="Merchandise size"
            name="size"
            options={['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Not required']}
          />
          <Field name="diet" label="Dietary requirements" placeholder="None" full />
          <Field
            name="contact"
            label="Emergency contact · organiser only"
            placeholder="Name and phone number"
            full
            required
          />
          <label className="field span-all">
            Transport
            <select value={ride} onChange={(ev) => chooseRide(ev.target.value)}>
              {rideChoices.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          </label>
          {ride === rideChoices[2] && !full && <RideFields />}
        </>
      )}
      <Field
        label="Promo code (optional)"
        value={code}
        onChange={(v) => promo(v.target.value)}
        placeholder="Enter code"
      />
      {!full && (
        <label className="field">
          Payment
          <select value={payment} onChange={(v) => pay(v.target.value)}>
            <option value="Paid">Simulate payment</option>
            <option value="Pending">Pay later</option>
            {organiser && <option>Complimentary</option>}
          </select>
        </label>
      )}
      {error && (
        <span className="span-all red" role="alert">
          {error}
        </span>
      )}
      <small className="span-all">
        Demo only. Use fictional details.{' '}
        {full
          ? 'The waitlist does not reserve a ticket or take payment.'
          : 'No money will be collected.'}
      </small>
      <button className="btn primary span-all" type="submit">
        {full
          ? 'Join waitlist'
          : (payment === 'Paid' ? 'Register' : 'Reserve ticket') + ' · ' + money(amount)}
        {disc > 0 ? ' (' + disc + '% off)' : ''}
      </button>
    </form>
  )
}
export function Registrations() {
  const { event: e, organiser, save } = useEvent(),
    { show } = useClub()
  const [q, search] = useState(''),
    [state, filter] = useState('All statuses')
  const guests = activeGuests(e)
  const list = e.guests.filter(
    (g) =>
      (state === 'All statuses' || state === g.paid || (state === 'Checked in' && g.checked)) &&
      (g.name + ' ' + g.id + ' ' + g.email + ' ' + g.team)
        .toLowerCase()
        .includes(q.toLowerCase().replace('bulldogs:' + e.id + ':', '')),
  )
  const toggle = (g: Guest) =>
    save(
      { guests: e.guests.map((x) => (g === x ? { ...x, checked: !x.checked } : x)) },
      g.checked ? 'Check-in reversed' : 'Checked in ' + g.name,
    )
  return (
    <div className="stack">
      <Summary
        values={[
          ['Registered', guests.length, 'Capacity ' + e.capacity],
          ['Checked in', guests.filter((g) => g.checked).length],
          ['Waitlist', e.guests.filter((g) => g.paid === 'Waitlist').length],
          ['Refunded', money(e.guests.reduce((n, g) => n + (g.paid === 'Refunded' ? g.amount : 0), 0))],
        ]}
      />
      <Panel
        title="Ticket inventory"
        actions={
          organiser && (
            <button onClick={() => show('fund-tickets')} className="btn compact">
              <Settings2 />
              Configure tickets
            </button>
          )
        }
      >
        <Table
          heads={['Ticket type', 'Price', 'Early bird', 'Reserved', 'Available']}
          rows={e.tickets.map((t) => {
            const n = guests.filter((g) => g.ticket === t.id).length
            return [
              t.name,
              money(t.price),
              t.until ? money(t.early) + ' through ' + when(t.until) : '—',
              n + ' / ' + t.cap,
              Math.max(0, Math.min(t.cap - n, e.capacity - guests.length)),
            ]
          })}
        />
      </Panel>
      {organiser ? (
        <>
          <div className="split tools">
            <div className="actions">
              <Finder placeholder="Name or ticket ID" value={q} set={search} />
              <Filter
                label="Registration status"
                options={[
                  'All statuses',
                  'Paid',
                  'Pending',
                  'Checked in',
                  'Complimentary',
                  'Waitlist',
                  'Refunded',
                  'Cancelled',
                ]}
                value={state}
                set={filter}
              />
            </div>
            <button className="btn primary" onClick={() => show('fund-register')}>
              <Plus />
              Add registration
            </button>
          </div>
          <Panel>
            <Table
              heads={[
                'Attendee',
                'Ticket',
                e.type === 0 ? 'Nation' : e.type === 3 ? 'Ability' : 'Reference',
                'Payment',
                'Amount',
                'Attendance',
                '',
              ]}
              rows={list.map((g) => [
                <button onClick={() => show('fund-ticket', '', g.id)}>
                  <b>{g.name}</b>
                </button>,
                e.tickets.find((t) => t.id === g.ticket)?.name,
                e.type === 0 ? g.team : e.type === 3 ? g.ability : g.id,
                <Tag tone={g.paid === 'Paid' ? 'green' : g.paid === 'Pending' ? 'amber' : 'gray'}>
                  {g.paid}
                </Tag>,
                money(g.amount),
                admitted(g) ? (
                  <button className="btn compact" onClick={() => toggle(g)}>
                    {g.checked ? (
                      <>
                        <Check />
                        Checked in
                      </>
                    ) : (
                      'Check in'
                    )}
                  </button>
                ) : (
                  '—'
                ),
                <button className="link" onClick={() => show('fund-ticket', '', g.id)}>
                  <QrCode />
                  Manage
                </button>,
              ])}
            />
          </Panel>
        </>
      ) : (
        <div className="banner gray">
          <LockKeyhole />
          Participant details are restricted to council organisers.
        </div>
      )}
    </div>
  )
}
export function TicketDialog() {
  const { event: e, organiser, save } = useEvent(),
    { popup, show, close } = useClub()
  const [draft, change] = useState(e)
  const [confirm, ask] = useState(false)
  const [error, err] = useState('')
  const [contact, setContact] = useState(false)
  if (!organiser)
    return (
      <Modal title="Restricted">
        <Empty>Only council organisers have access.</Empty>
      </Modal>
    )
  if (popup?.kind === 'fund-register')
    return (
      <Modal title="Add registration" wide>
        <Register onFinish={(g) => show('fund-ticket', '', g.id)} />
      </Modal>
    )
  if (popup?.kind === 'fund-tickets')
    return (
      <Modal title="Ticket settings" wide>
        <div className="stack">
          <TicketsEditor e={draft} change={(v) => change({ ...draft, ...v })} />
          {error && <span className="red">{error}</span>}
          {e.type === 1 && (
            <small>
              Editing admission terms closes registration until the format is reviewed again.
            </small>
          )}
          <button
            className="btn primary"
            onClick={() => {
              if (
                draft.tickets.some(
                  (t, i) =>
                    !t.name.trim() ||
                    t.cap < Math.max(1, activeGuests(e).filter((g) => g.ticket === t.id).length) ||
                    (t.until && (t.early > t.price || t.until > e.date)) ||
                    (e.type === 0 && i === 0 && t.cap !== 64),
                )
              )
                return err(
                  'Check ticket names, capacity and early prices. The draw needs 64 competitor places.',
                )
              save(
                {
                  tickets: draft.tickets,
                  discount: draft.discount,
                  code: draft.code,
                  ...(e.type === 1 ? { published: false, approval: '' } : {}),
                },
                'Ticket settings updated',
              )
              close()
            }}
          >
            Save ticket settings
          </button>
        </div>
      </Modal>
    )
  const g = e.guests.find((x) => x.id === popup?.extra)!
  if (!g)
    return (
      <Modal title="Ticket unavailable">
        <Empty>Ticket no longer exists</Empty>
      </Modal>
    )
  const t = e.tickets.find((t) => t.id === g.ticket)!
  const waiting = g.paid === 'Waitlist'
  const teamTaken = g.team && e.guests.some((x) => x !== g && admitted(x) && g.team === x.team)
  function update(v: Partial<Guest>) {
    const next = { ...g, ...v }
    const leaving = !admitted(next)
    const reset = leaving && e.draw.includes(g.id)
    save(
      {
        guests: e.guests.map((x) =>
          x === g
            ? leaving
              ? { ...next, room: '', ride: '', checked: false, out: 0 }
              : waiting
                ? nextSeat(e, next)
                : next
            : x,
        ),
        ...(reset ? { draw: [], scores: {}, schedule: {} } : {}),
      },
      'Registration updated',
    )
    close()
  }
  return (
    <Modal title="Manage registration">
      <div className="stack">
        <Pass e={e} g={g} />
        <Fields
          pairs={[
            ['Email', g.email],
            ['Attendance', g.checked ? 'Checked in' : 'Not checked in'],
            ...(e.type === 3
              ? ([
                  ['Ability', g.ability],
                  ['Dietary needs', g.diet || 'None'],
                  ['Size', g.size],
                  ['Accommodation', e.rooms.find((r) => r.id === g.room)?.cabin || 'Unassigned'],
                ] as [string, string][])
              : []),
          ]}
        />
        {e.type === 3 && (
          <>
            <button className="link" onClick={() => setContact(!contact)}>
              <ShieldCheck />
              {contact ? 'Hide' : 'Reveal'} emergency contact
            </button>
            {contact && <div className="banner amber">{g.contact}</div>}
          </>
        )}
        {waiting && teamTaken && <p>This nation is taken. Reassign it before promoting.</p>}
        {g.team && (
          <label className="field">
            National team
            <select value={g.team} onChange={(v) => update({ team: v.target.value })}>
              {nationList
                .filter((n) => g.team === n || !activeGuests(e).some((x) => x.team === n))
                .map((n) => (
                  <option key={n}>{n}</option>
                ))}
            </select>
          </label>
        )}
        <div className="actions">
          {g.paid === 'Pending' && (
            <button className="btn primary" onClick={() => update({ paid: 'Paid' })}>
              Record demo payment
            </button>
          )}
          {waiting && (
            <button
              className="btn primary"
              disabled={isFull(e, t) || !!teamTaken}
              onClick={() => update({ paid: 'Pending' })}
            >
              {isFull(e, t) ? 'No places available' : 'Promote from waitlist'}
            </button>
          )}
          {admitted(g) && (
            <button className="btn" onClick={() => update({ checked: !g.checked })}>
              {g.checked ? 'Undo check-in' : 'Check in'}
            </button>
          )}
          {(admitted(g) || waiting) && (
            <button className="btn red" onClick={() => ask(!confirm)}>
              {g.paid === 'Paid' ? 'Refund ticket' : 'Cancel registration'}
            </button>
          )}
        </div>
        {confirm && (
          <>
            <p>
              This releases the place.{' '}
              {e.draw.includes(g.id) &&
                'Removing a drawn competitor clears the draw and all scores. A fresh draw will be needed.'}
            </p>
            <button
              className="btn red"
              onClick={() => update({ paid: g.paid === 'Paid' ? 'Refunded' : 'Cancelled' })}
            >
              Confirm {g.paid === 'Paid' ? 'refund' : 'cancellation'}
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}
