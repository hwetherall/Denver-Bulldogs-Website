import { useState } from 'react'
import { BedSingle, CarFront, Hotel, Plus, Trash2, X, GripVertical, Pencil } from 'lucide-react'
import { useClub } from '../club'
import { timeLabel, uid } from '../data'
import { Empty, Panel, Tag, Field, Modal, Submit, Summary, formValues, Person } from '../ui'
import { activeGuests, type Guest } from './model'
import { useEvent } from './store'
export const rideChoices = ['Own transport', 'Request a seat', 'Offer a carpool']
export function RideFields() {
  return (
    <>
      <Field name="from" required label="Departure point" />
      <Field
        name="seats"
        min={1}
        max={12}
        defaultValue={3}
        type="number"
        required
        label="Passenger seats"
      />
      <Field name="departure" label="Departure" type="time" defaultValue="14:00" required />
      <Field name="arrival" label="Arrival" type="time" defaultValue="16:00" required />
    </>
  )
}
export function LodgingDialog() {
  const { event: e, save } = useEvent(),
    { popup, close } = useClub()
  const ride = popup?.kind === 'fund-car',
    room = e.rooms.find((x) => x.id === popup?.extra)
  const inRoom = room ? activeGuests(e).filter((g) => g.room === room.id).length : 0
  return (
    <Modal title={ride ? 'Offer a carpool' : room ? 'Edit bedroom' : 'Add a bedroom'}>
      <form
        className="form-grid"
        onSubmit={(ev) => {
          ev.preventDefault()
          const v = formValues(ev.currentTarget)
          if (ride) {
            save(
              {
                rides: [
                  ...e.rides,
                  {
                    id: uid(),
                    driver: v.driver,
                    from: v.from,
                    departure: v.departure,
                    arrival: v.arrival,
                    seats: +v.seats,
                  },
                ],
              },
              'Ride posted',
            )
          } else {
            const r = { id: room?.id || uid(), name: v.room, cabin: v.cabin, beds: +v.beds }
            save(
              { rooms: room ? e.rooms.map((x) => (x.id === room.id ? r : x)) : [...e.rooms, r] },
              'Room plan updated',
            )
          }
          close()
        }}
      >
        {ride ? (
          <>
            <Field name="driver" label="Driver name" required full />
            <RideFields />
          </>
        ) : (
          <>
            <Field name="cabin" label="Cabin name" defaultValue={room?.cabin} required full />
            <Field name="room" required label="Bedroom" defaultValue={room?.name} />
            <Field
              name="beds"
              required
              min={Math.max(inRoom, 1)}
              max={40}
              type="number"
              label="Beds"
              defaultValue={room?.beds || 4}
            />
            {room && !inRoom && (
              <button
                type="button"
                className="link red span-all"
                onClick={() => {
                  save({ rooms: e.rooms.filter((r) => r.id !== room.id) }, 'Room removed')
                  close()
                }}
              >
                <Trash2 />
                Remove empty room
              </button>
            )}
          </>
        )}
        <Submit label={ride ? 'Post ride' : 'Save room'} />
      </form>
    </Modal>
  )
}
export function Accommodation() {
  const { event: e, save } = useEvent(),
    { show, toast } = useClub()
  const [selected, select] = useState(''),
    [hover, setHover] = useState('')
  const guests = activeGuests(e).filter((g) => g.ticket === e.tickets[0].id)
  const waiting = guests.filter((g) => !g.room)
  const beds = e.rooms.reduce((a, b) => a + b.beds, 0)
  function assign(id: string, room: string) {
    if (!id) {
      toast('Choose a guest first')
      return
    }
    if (room && guests.filter((g) => g.room === room).length >= e.rooms.find((r) => r.id === room)!.beds)
      return toast('That bedroom is full')
    save(
      { guests: e.guests.map((g) => (g.id === id ? { ...g, room } : g)) },
      room ? 'Bed assigned' : 'Guest unassigned',
    )
    select('')
  }
  function allocate() {
    const free = e.rooms.flatMap((r) =>
      Array(Math.max(0, r.beds - guests.filter((g) => g.room === r.id).length)).fill(r.id),
    )
    save(
      {
        guests: e.guests.map((g) =>
          waiting.includes(g) && free.length ? { ...g, room: free.shift() } : g,
        ),
      },
      'Available beds assigned',
    )
    select('')
  }
  function chip(g: Guest) {
    return (
      <div
        key={g.id}
        className={'bed-guest ' + (selected === g.id ? 'selected' : '')}
        draggable
        onDragStart={(ev) => {
          ev.dataTransfer.setData('text/plain', g.id)
          select(g.id)
        }}
        onDragEnd={() => setHover('')}
      >
        <button aria-pressed={selected === g.id} onClick={() => select(selected === g.id ? '' : g.id)}>
          <GripVertical />
          {g.name}
        </button>
        {g.room && (
          <button
            aria-label={'Unassign ' + g.name}
            className="icon-btn"
            onClick={() => assign(g.id, '')}
          >
            <X />
          </button>
        )}
      </div>
    )
  }
  return (
    <div className="stack">
      <Summary
        values={[
          ['Cabins', new Set(e.rooms.map((r) => r.cabin)).size, e.accommodation],
          ['Total beds', beds, e.rooms.length + ' bedrooms'],
          ['Available beds', beds - guests.length + waiting.length],
          ['Awaiting a bed', waiting.length, 'Full weekend packages'],
        ]}
      />
      <div className="split tools">
        <p>Drag a guest to a bedroom, or select a name and tap an open bed.</p>
        <div className="actions">
          <button className="btn" onClick={() => show('fund-room')}>
            <Plus />
            Add room
          </button>
          <button
            className="btn primary"
            disabled={!waiting.length || beds <= guests.length - waiting.length}
            onClick={allocate}
          >
            Auto-assign beds
          </button>
        </div>
      </div>
      <div className="bed-plan">
        <Panel title="Unassigned guests" className="bed-queue">
          <div className="bed-stack">
            {waiting.map(chip)}
            {!waiting.length && <Empty>Everyone has a bed</Empty>}
          </div>
        </Panel>
        <div className="stack">
          {[...new Set(e.rooms.map((r) => r.cabin))].map((c) => {
            const rooms = e.rooms.filter((r) => r.cabin === c),
              max = rooms.reduce((n, r) => n + r.beds, 0),
              used = guests.filter((g) => rooms.some((r) => r.id === g.room)).length
            return (
              <Panel
                key={c}
                title={
                  <>
                    <Hotel className="accent" />
                    {c} Cabin
                  </>
                }
                actions={<Tag tone={used === max ? 'gray' : 'green'}>{max - used} beds open</Tag>}
              >
                <div className="two">
                  {rooms.map((r) => {
                    const occupants = guests.filter((g) => g.room === r.id)
                    return (
                      <section
                        key={r.id}
                        className={'bed-stack sub-panel ' + (hover === r.id ? 'over-room' : '')}
                        onDragOver={(ev) => {
                          ev.preventDefault()
                          setHover(r.id)
                        }}
                        onDragLeave={() => setHover('')}
                        onDrop={(ev) => {
                          ev.preventDefault()
                          assign(ev.dataTransfer.getData('text/plain'), r.id)
                          setHover('')
                        }}
                      >
                        <div className="split mb-2">
                          <b>
                            {r.name} · {occupants.length}/{r.beds}
                          </b>
                          <button
                            className="icon-btn"
                            aria-label={'Edit ' + c + ' ' + r.name}
                            onClick={() => show('fund-room', '', r.id)}
                          >
                            <Pencil />
                          </button>
                        </div>
                        {occupants.map(chip)}
                        {Array.from({ length: r.beds - occupants.length }, (_, i) => (
                          <button key={i} className="free-bed" onClick={() => assign(selected, r.id)}>
                            <BedSingle />
                            {selected ? 'Assign here' : 'Open bed'}
                          </button>
                        ))}
                      </section>
                    )
                  })}
                </div>
              </Panel>
            )
          })}
          {!e.rooms.length && <Empty>Add a cabin and bedroom to begin</Empty>}
        </div>
      </div>
    </div>
  )
}
export function Carpools() {
  const { event: e, save } = useEvent(),
    { show } = useClub()
  const guests = activeGuests(e)
  const requests = guests.filter((g) => g.ride === 'request')
  const [id, select] = useState('')
  const onRide = (ride: string) => guests.filter((g) => g.ride === ride)
  function move(id: string, ride: string) {
    save({ guests: e.guests.map((g) => (g.id === id ? { ...g, ride } : g)) }, 'Transport updated')
    select('')
  }
  return (
    <div className="stack">
      <div className="split tools">
        <h2>
          <CarFront />
          Carpool board
        </h2>
        <button className="btn primary" onClick={() => show('fund-car')}>
          <Plus />
          Offer a ride
        </button>
      </div>
      <Panel title="Seat requests" actions={<Tag tone="blue">{requests.length} waiting</Tag>}>
        <div className="actions mb-4">
          <select
            className="btn"
            aria-label="Guest needing transport"
            value={id}
            onChange={(ev) => select(ev.target.value)}
          >
            <option value="">Select a participant</option>
            {guests
              .filter((g) => !g.ride)
              .map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
          </select>
          <button className="btn" disabled={!id} onClick={() => move(id, 'request')}>
            Request seat
          </button>
        </div>
        <div className="rows">
          {requests.map((g) => (
            <div key={g.id} className="row split">
              <Person name={g.name} />
              <div className="actions">
                <select
                  className="btn compact"
                  aria-label={'Assign ' + g.name}
                  value=""
                  onChange={(ev) => move(g.id, ev.target.value)}
                >
                  <option value="" disabled>
                    Assign a ride
                  </option>
                  {e.rides
                    .filter((r) => onRide(r.id).length < r.seats && r.driver !== g.name)
                    .map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.driver} · {r.from}
                      </option>
                    ))}
                </select>
                <button className="icon-btn" aria-label="Cancel request" onClick={() => move(g.id, '')}>
                  <X />
                </button>
              </div>
            </div>
          ))}
        </div>
      </Panel>
      <div className="two">
        {e.rides.map((r) => (
          <Panel
            key={r.id}
            title={r.driver}
            actions={<Tag tone="green">{r.seats - onRide(r.id).length} seats open</Tag>}
          >
            <p>
              {r.from} · {timeLabel(r.departure)} → {timeLabel(r.arrival)}
            </p>
            <div className="rows mt-3">
              {onRide(r.id).map((g) => (
                <div key={g.id} className="row split">
                  {g.name}
                  <button className="link" onClick={() => move(g.id, 'request')}>
                    Return to queue
                  </button>
                </div>
              ))}
            </div>
            {!onRide(r.id).length && (
              <button
                className="link red mt-4"
                onClick={() => save({ rides: e.rides.filter((x) => r.id !== x.id) })}
              >
                Withdraw ride
              </button>
            )}
          </Panel>
        ))}
      </div>
    </div>
  )
}
