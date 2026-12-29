import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarPlus,
  CheckCircle2,
  MapPin,
  Navigation,
} from 'lucide-react'
import { useClub } from '../club'
import { matchResults, timeLabel, when, type ClubEvent } from '../data'
import { useFunds } from '../fund/store'
import { Artwork } from '../fund/Artwork'
import { calendar } from '../calendar'
import {
  Banner,
  fixture,
  Invite,
  longDate,
  SectionHead,
  site,
  training,
  useSchedule,
  WhenWhere,
} from './shared'

function Fixtures({ events }: { events: ClubEvent[] }) {
  if (!events.length) return <p>No dates have been announced yet.</p>
  return (
    <div className="db-list">
      {events.map((e) => (
        <a key={e.id} href={site('fixture/' + e.id)}>
          <div className="db-date">
            {when(e.date).split(' ')[0]}
            <b>{e.date.slice(-2)}</b>
          </div>
          <div>
            <span className="db-label">{e.type}</span>
            <h3>{e.title}</h3>
          </div>
          <div className="db-venue">
            <div>
              {longDate(e.date, true).split(',')[0]} · {timeLabel(e.time)} MT
            </div>
            <span>
              <MapPin />
              {e.place}
            </span>
          </div>
          <ArrowUpRight />
        </a>
      ))}
    </div>
  )
}
function Results() {
  return (
    <div className="db-scores">
      <div>
        <b>Denver vs.</b>
        <b>Men’s</b>
        <b>Women’s</b>
      </div>
      {matchResults.map(({ team, date, scores }) => (
        <div key={team}>
          <div>
            <small>{date}</small>
            <h3>{team}</h3>
          </div>
          <strong>{scores[0]}</strong>
          <strong>{scores[1]}</strong>
        </div>
      ))}
    </div>
  )
}
export function Schedule() {
  const { s } = useClub()
  const dates = useSchedule()
  const [index, select] = useState(0)
  const calendar = [dates, dates.filter(fixture), dates.filter(training)]
  return (
    <>
      <Banner title="Schedule" kicker={s.year + ' season · Mountain time'} />
      <section className="db-wrap db-section">
        <div className="db-filter">
          {['Upcoming', 'Matches', 'Training', 'Results'].map((name, i) => (
            <button key={name} aria-pressed={i === index} onClick={() => select(i)}>
              {name}
            </button>
          ))}
        </div>
        {index === 3 ? <Results /> : <Fixtures events={calendar[index]} />}
      </section>
      <EventCards preview />
    </>
  )
}
export function EventCards({ preview = false }: { preview?: boolean }) {
  const { events, publicUrl, today } = useFunds()
  const list = events
    .filter((e) => e.published && e.end >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
  if (!list.length) return null
  return (
    <div className="db-wrap db-section fund">
      <SectionHead
        title={preview ? 'Upcoming events' : 'Fundraisers'}
        link={preview ? 'events' : undefined}
        label="All events"
      />
      <div className="db-events">
        {list.slice(0, preview ? 3 : undefined).map((e) => (
          <a className="db-event" key={e.id} href={publicUrl(e.id)}>
            <Artwork e={e} />
            <div className="db-event-text">
              <div>
                <span className="db-label">
                  {when(e.date, true)} · {timeLabel(e.time)} MT
                </span>
                <h3>{e.title}</h3>
                <p>{e.place}</p>
              </div>
              <ArrowUpRight />
            </div>
          </a>
        ))}
      </div>
    </div>
  )
}
export function Events() {
  const dates = useSchedule().filter((e) => !fixture(e) && e.type !== 'Training')
  return (
    <>
      <Banner title="Club events" kicker="Socials & fundraising" art="club" />
      <EventCards />
      <div className="db-light">
        <section className="db-wrap db-section">
          <SectionHead title="Around the club" />
          <Fixtures events={dates} />
        </section>
      </div>
      <Invite />
    </>
  )
}
export function EventPage({ id }: { id: string }) {
  const { s, patch } = useClub()
  const e = useSchedule().find((x) => x.id === id)
  const [saved, save] = useState(false)
  if (!e)
    return (
      <div className="db-wrap db-section">
        <h1 className="db-title">Event unavailable</h1>
        <a className="db-link" href={site('schedule')}>
          Find another date <ArrowRight />
        </a>
      </div>
    )
  const practice = training(e)
  const match = fixture(e)
  const text = practice
    ? 'Meet the team on the grass ten minutes before the session. Bring water, comfortable sportswear and runners or cleats. We’ll supply the footballs and pair you with a teammate.'
    : match
      ? 'Come and cheer on the Bulldogs. Arrive a little early to find the ground and catch the warm-up. Look for the Denver colours on the boundary.'
      : 'Join players, friends and supporters at ' +
        e.place +
        '. Let us know you’re coming so our volunteers can plan for the day.'
  return (
    <>
      <Banner
        title={e.type}
        kicker={longDate(e.date)}
        art={practice ? 'team' : match ? 'footy' : 'club'}
      />
      <div className="db-wrap db-section db-split">
        <div className="db-prose">
          <a className="db-link" href={site('schedule')}>
            <ArrowLeft />
            Schedule
          </a>
          <h2 className="db-title">{e.title}</h2>
          <WhenWhere event={e} />
          <p>{text}</p>
          <div className="db-buttons">
            <a className="db-button db-ghost" download={e.id + '.ics'} href={calendar(e)}>
              <CalendarPlus />
              Add to calendar
            </a>
            <a
              className="db-link"
              target="_blank"
              rel="noreferrer"
              href={
                'https://www.google.com/maps/search/?api=1&query=' +
                encodeURIComponent(e.place + (!e.place.includes(',') ? ', Denver, CO' : ''))
              }
            >
              Directions
              <Navigation />
            </a>
          </div>
        </div>
        <div className="db-panel">
          {practice ? (
            <>
              <h3>First time?</h3>
              <p>Tell us a bit about yourself so we can welcome you to training.</p>
              <a className="db-button" href={site('join/' + e.id)}>
                Try a session <ArrowRight />
              </a>
            </>
          ) : saved ? (
            <div role="status">
              <CheckCircle2 /> Your RSVP is saved in this demo.
            </div>
          ) : (
            <>
              <h3>{match ? 'Coming to watch?' : 'Join us'}</h3>
              <form
                className="db-form"
                onSubmit={(ev) => {
                  ev.preventDefault()
                  const name = String(new FormData(ev.currentTarget).get('name')).trim()
                  if (!name) return
                  if (!e.guests.includes(name))
                    patch({
                      events: s.events.map((item) =>
                        item.id === id ? { ...item, guests: [...e.guests, name] } : item,
                      ),
                      registrations: s.registrations + 1,
                    })
                  save(true)
                }}
              >
                <label>
                  Full name
                  <input name="name" required pattern=".*\S.*" maxLength={80} />
                </label>
                <small>Local demo. Use a fictional name.</small>
                <button className="db-button" type="submit">
                  RSVP <ArrowRight />
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  )
}
