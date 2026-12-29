import { useEffect, useRef, useState } from 'react'
import { ArrowRight, CheckCircle2, Plus } from 'lucide-react'
import { useClub } from '../club'
import {
  nextActions,
  offset,
  owners,
  programs,
  sources,
  uid,
  type Prospect,
  type Sponsor,
} from '../data'
import { formValues } from '../formValues'
import { Banner, site, training, useSchedule, WhenWhere } from './shared'
import { Logos } from './Club'

function Thanks({ partner }: { partner: boolean }) {
  const result = useRef<HTMLDivElement>(null)
  useEffect(() => {
    result.current?.scrollIntoView({ block: 'center' })
  }, [])
  return (
    <div ref={result} className="db-prose" role="status">
      <CheckCircle2 />
      <h3>{partner ? 'Partnership enquiry saved' : 'Thanks for your interest!'}</h3>
      <p>
        {partner
          ? 'Your enquiry is in the demo sponsorship pipeline.'
          : 'New enquiries appear on the club’s demo recruitment list. We keep one entry per email address.'}{' '}
        This preview saves only in your browser. No email was sent.
      </p>
      <a href={site(partner ? 'events' : 'schedule')} className="db-link">
        {partner ? 'Explore club events' : 'View schedule'}
        <ArrowRight />
      </a>
    </div>
  )
}
function Enquiry({ initial = '', partner = false }: { initial?: string; partner?: boolean }) {
  const { s, today, patch } = useClub()
  const [saved, save] = useState(false)
  const dates = useSchedule().filter(training)
  const selected = dates.find((e) => e.id === initial)
  if (saved) return <Thanks partner={partner} />
  return (
    <form
      className="db-form"
      onSubmit={(ev) => {
        ev.preventDefault()
        const values = formValues(ev.currentTarget)
        const { name, email, message } = values
        if (!name || !email) return
        if (partner) {
          const enquiry: Sponsor = {
            id: uid(),
            name: values.company,
            owner: owners[6],
            tier: values.tier,
            stage: 'Enquiry',
            value: 0,
            renewal: offset(today, 365),
            items: [],
            enquiry: { name, email, message },
          }
          patch({ sponsors: [enquiry, ...s.sponsors] }, values.company + ' enquired about a partnership')
        } else {
          const date = dates.find((d) => d.id === values.date)
          const person: Prospect = {
            id: uid(),
            name,
            email,
            program: values.program,
            source: values.source,
            owner: owners[4],
            enquiry: today,
            contact: '',
            action: nextActions[0],
            sport: values.sport,
            notes: [date ? date.title + ' · ' + date.date : '', message].filter(Boolean).join('\n'),
            stage: 0,
            history: [{ stage: 0, date: today }],
            web: true,
          }
          if (![...s.prospects, ...s.members].some((p) => p.email.toLowerCase() === email.toLowerCase()))
            patch({ prospects: [person, ...s.prospects] }, name + ' enquired through the club website')
        }
        save(true)
      }}
    >
      <h2>{partner ? 'Partnership enquiry' : 'Player enquiry'}</h2>
      <label>
        Full name
        <input required maxLength={80} pattern=".*\S.*" name="name" autoComplete="off" />
      </label>
      <label>
        Email address
        <input type="email" required name="email" maxLength={160} autoComplete="off" />
      </label>
      {partner ? (
        <>
          <label>
            Business name
            <input required pattern=".*\S.*" maxLength={100} name="company" />
          </label>
          <label>
            Partnership level
            <select name="tier">
              {['Bronze', 'Silver', 'Gold', 'Platinum'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <>
          <div className="db-fields">
            <label>
              Program
              <select
                name="program"
                defaultValue={initial === 'women' ? programs[1] : initial === 'men' ? programs[0] : ''}
                required
              >
                <option value="" disabled>
                  Select a team
                </option>
                {programs.map((p) => (
                  <option key={p} value={p}>
                    {p} team
                  </option>
                ))}
              </select>
            </label>
            <label>
              Footy experience
              <select name="sport">
                <option>New to footy</option>
                <option>Played socially</option>
                <option>Played competitively</option>
              </select>
            </label>
          </div>
          {dates.length > 0 && (
            <label>
              Preferred first session
              <select name="date" defaultValue={selected?.id || ''}>
                <option value="">Flexible</option>
                {dates.map((d) => (
                  <option value={d.id} key={d.id}>
                    {d.title} · {d.date}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label>
            How did you find us?
            <select name="source" defaultValue="Club website">
              {sources.map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
        </>
      )}
      <label>
        Message (optional)
        <textarea rows={3} maxLength={800} name="message" />
      </label>
      <small>Local demonstration. Use fictional details. This form saves in your browser only.</small>
      <button className="db-button" type="submit">
        Submit enquiry <ArrowRight />
      </button>
    </form>
  )
}
export function Join({ program }: { program?: string }) {
  const next = useSchedule().filter(training)
  const first = next.find((e) => e.id === program) || next[0]
  return (
    <>
      <Banner
        title="Play with us"
        kicker="Join the Bulldogs"
        art={program === 'women' ? 'mark' : 'footy'}
      />
      <div className="db-wrap db-section db-split db-top">
        <div className="db-prose">
          <h2 className="db-title">Your first kick</h2>
          <p>
            Our men’s and women’s teams welcome new players throughout the season. If you’re curious
            about Australian football, come along for a session and see how it feels.
          </p>
          {first && (
            <div className="db-panel">
              <span className="db-label">{first === next[0] ? 'Next session' : first.title}</span>
              <WhenWhere event={first} />
              <a className="db-link" href={site('fixture/' + first.id)}>
                Session details <ArrowRight />
              </a>
            </div>
          )}
          {[
            [
              'Do I need experience?',
              'No. A teammate will walk you through the basics, from holding the football to kicking and handballing.',
            ],
            [
              'What should I bring?',
              'Bring water, running shoes or cleats, and something comfortable to train in. Look for the red, white and blue guernseys.',
            ],
            [
              'Can I watch first?',
              'Of course. Come ten minutes before training and introduce yourself, or join us on the boundary at a home match.',
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <Plus />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <div className="db-panel">
          <Enquiry initial={program} />
        </div>
      </div>
    </>
  )
}
export function Partners() {
  return (
    <>
      <Banner title="Our partners" kicker="Support the Bulldogs" art="game" />
      <section className="db-wrap db-section">
        <Logos />
      </section>
      <section className="db-light">
        <div className="db-wrap db-section db-split db-top">
          <div className="db-prose">
            <h2 className="db-title">Back the Bulldogs</h2>
            <p>
              Local partners help us hire fields, put footballs in new players’ hands and travel to
              Nationals. Meet players and supporters at the oval, on our website and at club events.
            </p>
            {[
              'Bronze · Club website recognition',
              'Silver · Social and event features',
              'Gold · Home match signage',
              'Platinum · Season partnership',
            ].map((t) => (
              <div className="db-tier" key={t}>
                {t}
              </div>
            ))}
          </div>
          <div className="db-panel db-white">
            <Enquiry partner />
          </div>
        </div>
      </section>
    </>
  )
}
