import { calendar } from '../calendar'
import { useState } from 'react'
import {
  CalendarPlus,
  Check,
  Share2,
  MapPin,
  CalendarDays,
  ShieldCheck,
  ArrowRight,
  Copy,
} from 'lucide-react'
import { money, when, timeLabel, pct } from '../data'
import { Panel, Tag, Progress } from '../ui'
import { Artwork, Sponsors } from './Artwork'
import { isOpen, activeGuests, isFull, type Guest } from './model'
import { Register, Pass, price } from './Tickets'
import { metrics } from './finance'
import { disclaimer } from './Poker'
import { useEvent } from './store'
export function Share({ copy = false }: { copy?: boolean }) {
  const { event: e, publicUrl } = useEvent()
  const [done, set] = useState(false),
    [manual, show] = useState(false)
  const url = publicUrl(e.id)
  async function share() {
    if (navigator.share && !copy) {
      try {
        await navigator.share({ title: e.title, text: e.title, url })
        return
      } catch (err) {
        if ((err as Error).name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      set(true)
      setTimeout(() => set(false), 2000)
    } catch {
      show(true)
    }
  }
  return (
    <>
      <button className="btn" onClick={share}>
        {done ? (
          <>
            <Check />
            Copied
          </>
        ) : copy ? (
          <>
            <Copy />
            Copy link
          </>
        ) : (
          <>
            <Share2 />
            Share
          </>
        )}
      </button>
      {manual && (
        <input
          className="btn"
          aria-label="Share link"
          readOnly
          value={url}
          onFocus={(e) => e.target.select()}
        />
      )}
    </>
  )
}
export function PublicEvent() {
  const { event: e, today } = useEvent()
  const [ticket, choose] = useState(''),
    [guest, setGuest] = useState<Guest>()
  const open = isOpen(e, today)
  const n = activeGuests(e).length,
    profit = metrics(e).net
  const faq = [
    [
      'Who can attend?',
      e.type === 1
        ? disclaimer
        : e.type === 0
          ? 'Competitors and spectators are welcome. Competitors select one available national team. Bring your demo ticket to check-in.'
          : 'Members, friends and new supporters are welcome. Choose one ticket per guest.',
    ],
    [
      e.type === 3 ? 'What costs are separate?' : 'What does admission cover?',
      e.type === 3
        ? 'Lift tickets, equipment rental and transport are separate costs unless explicitly included in your package.'
        : e.tickets.map((t) => t.details).join(' '),
    ],
    [
      'What happens if tickets sell out?',
      'Join the waiting list without paying. An organiser can offer you a place when one becomes available.',
    ],
    [
      'Where does the money go?',
      'Net proceeds support Denver Bulldogs club operations, including travel and player development. This is a local demo and payments are simulated.',
    ],
  ]
  return (
    <div className="public-fund fund">
      <div className="public-top split">
        <a className="actions" href="#site/events" aria-label="Back to club events">
          <img alt="" width="46" src="/images/crest.png" />
          <b>Denver Bulldogs</b>
          <Tag tone="blue">Demo</Tag>
        </a>
        <Share />
      </div>
      <Artwork e={e} large />
      <div className="public-content">
        <div className="stack">
          <div>
            <h1>{e.title}</h1>
            <div className="actions mt-4">
              <CalendarDays />
              {when(e.date, true)}
              {e.date !== e.end ? ' – ' + when(e.end) : ''} · {timeLabel(e.time)} MT
            </div>
            <div className="actions mt-2">
              <MapPin />
              {e.place}
            </div>
          </div>
          <p>{e.description}</p>
          {e.type === 3 && <p>{e.accommodation}. Lift tickets, rentals and transport are separate.</p>}
          {e.type === 1 && <div className="banner amber">{disclaimer}</div>}
          <a className="btn w-fit" download={e.id + '.ics'} href={calendar(e)}>
            <CalendarPlus />
            Add to calendar
          </a>
          <Panel title="Support the Bulldogs">
            <div className="stack">
              <p>Our goal is to raise {money(e.goal)} for the club.</p>
              <Progress value={pct(profit, e.goal)} />
              <small>{money(profit)} raised · Illustrative figures</small>
            </div>
          </Panel>
          <Panel title="Event partners">
            {e.sponsors.length ? (
              <Sponsors e={e} />
            ) : (
              <div className="actions">
                <ShieldCheck />
                Hosted by the Denver Bulldogs
              </div>
            )}
          </Panel>
          <Panel title="Frequently asked questions">
            {faq.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </Panel>
        </div>
        <div className="stack public-tickets">
          <Panel
            title="Tickets"
            actions={
              <Tag tone={open ? 'green' : 'gray'}>
                {open ? 'Registration open' : 'Registration closed'}
              </Tag>
            }
          >
            <div className="stack">
              <small>
                {Math.max(0, e.capacity - n)} places left · {e.capacity} total capacity
              </small>
              {e.tickets.map((t) => {
                const remaining = Math.min(
                  e.capacity - n,
                  t.cap - activeGuests(e).filter((g) => g.ticket === t.id).length,
                )
                return (
                  <div className="sub-panel stack" key={t.id}>
                    <div className="split">
                      <h3>{t.name}</h3>
                      <b>{money(price(t, today))}</b>
                    </div>
                    <p>{t.details}</p>
                    <small>
                      {remaining > 0 ? remaining + ' available' : 'Full'}
                      {t.until && today <= t.until
                        ? ' · Early bird through ' + when(t.until) + ' · Standard ' + money(t.price)
                        : ''}
                    </small>
                    {open && (
                      <button
                        className={'btn ' + (ticket === t.id ? '' : 'primary')}
                        onClick={() => {
                          setGuest(undefined)
                          choose(t.id)
                          requestAnimationFrame(() =>
                            document
                              .getElementById('registration')
                              ?.scrollIntoView({ behavior: 'smooth' }),
                          )
                        }}
                      >
                        {isFull(e, t) ? 'Join waitlist' : 'Select ticket'}
                        <ArrowRight />
                      </button>
                    )}
                  </div>
                )
              })}
              {!open && (
                <p>
                  {e.end < today
                    ? 'This event has finished.'
                    : e.type === 1 && !e.approval
                      ? 'Registration is awaiting organiser approval.'
                      : 'Registration has not opened yet.'}
                </p>
              )}
            </div>
          </Panel>
          {open && ticket && (
            <div id="registration">
              <Panel
                title={
                  guest
                    ? guest.paid === 'Waitlist'
                      ? 'On the waitlist'
                      : 'Registration confirmed'
                    : 'Register'
                }
              >
                {guest ? (
                  <Pass e={e} g={guest} />
                ) : (
                  <Register
                    key={ticket}
                    initial={ticket}
                    onFinish={(g) => {
                      setGuest(g)
                      document.getElementById('registration')?.scrollIntoView()
                    }}
                  />
                )}
              </Panel>
            </div>
          )}
        </div>
      </div>
      <small className="public-foot">Denver Bulldogs · Local demonstration · No live payments</small>
    </div>
  )
}
