import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Mountain,
  Coffee,
  Activity,
  Building2,
  Beer,
} from 'lucide-react'
import { useClub } from '../club'
import { offset, programs, when } from '../data'
import { EventCards } from './Schedule'
import {
  Banner,
  fixture,
  training,
  image,
  Invite,
  site,
  SectionHead,
  useSchedule,
  WhenWhere,
} from './shared'

const slides = [
  {
    image: 'footy',
    title: ['Denver', 'Bulldogs'],
    kicker: 'Denver, Colorado',
    caption: 'Australian Rules Football Club',
    action: 'Play With Us',
    link: 'join',
  },
  {
    image: 'mark',
    title: ['Women’s', 'Footy'],
    kicker: 'Denver Bulldogs',
    caption: 'From your first training session to Nationals.',
    action: 'Join the Team',
    link: 'join/women',
  },
  {
    image: 'game',
    title: ['One Club.', 'Two Teams.'],
    kicker: 'Denver Bulldogs',
    caption: 'Meet the club behind the guernsey.',
    action: 'Our Club',
    link: 'club',
  },
]
function Hero() {
  const [index, select] = useState(0)
  const slide = slides[index]
  function step(delta: number) {
    select((i) => (i + delta + slides.length) % slides.length)
  }
  return (
    <section
      className={'db-hero db-bg-' + slide.image}
      aria-label="Club highlights"
      aria-roledescription="carousel"
    >
      <img
        className="db-hero-photo"
        alt=""
        src={image(slide.image)}
        fetchPriority="high"
        key={slide.image}
      />
      <div className="db-wrap db-hero-inner">
        <div className="db-hero-copy" aria-live="polite">
          <div className="db-kicker">
            <i aria-hidden="true" />
            {slide.kicker}
            <span />
            Est. 1997
          </div>
          <h1 className="db-title">
            {slide.title[0]} <br />
            {slide.title[1]}
          </h1>
          <p>{slide.caption}</p>
          <div className="db-buttons">
            <a className="db-button" href={site(slide.link)}>
              {slide.action}
              <ArrowRight />
            </a>
            <a className="db-button db-outline" href={site('schedule')}>
              <CalendarDays />
              View Schedule
            </a>
          </div>
        </div>
        <div className="db-controls">
          <div>
            {slides.map((item, i) => (
              <button
                key={item.image}
                aria-pressed={index === i}
                aria-label={'Show ' + item.title.join(' ')}
                onClick={() => select(i)}
              />
            ))}
          </div>
          <div className="db-arrows">
            <button aria-label="Previous slide" onClick={() => step(-1)}>
              <ChevronLeft />
            </button>
            <button aria-label="Next slide" onClick={() => step(1)}>
              <ChevronRight />
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
function NextMatch() {
  const match = useSchedule().find(fixture)
  if (!match) return null
  const opponent = match.title.split(/ vs\.? /i)[1]
  return (
    <section className="db-next">
      <div className="db-wrap">
        <div className="db-match-info">
          <h2 className="db-label">Next match</h2>
          <WhenWhere event={match} />
        </div>
        <div className={'db-matchup' + (opponent === 'Austin Crows' ? '' : ' db-text-match')}>
          {opponent === 'Austin Crows' ? (
            <>
              <span>Denver Bulldogs</span>
              <img alt="" src="/images/crest.png" />
              <i>vs</i>
              <img alt="" src="/images/austin.png" />
              <span>{opponent}</span>
            </>
          ) : (
            <span>{match.title}</span>
          )}
        </div>
        <a className="db-button db-ghost" href={site('fixture/' + match.id)}>
          Match Details
          <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
const articles = [
  {
    id: 'dallas',
    label: 'Match report',
    days: -1,
    art: 'game',
    title: 'Bulldogs take both wins against Dallas',
    intro:
      'Two games, two wins and a good reason to stick around after the final siren. Denver’s men beat the Dallas Magpies 54–32 and our women finished 46–31 ahead.',
    text: 'The women set the tone early, closing down space in the middle and moving the ball wide on the rebound. Dallas came back after half-time, but a pair of late goals sealed a 15-point win.',
    end: 'The men found their rhythm in the second quarter. Clean hands at the stoppages gave the forwards room to lead, and Denver held on for a 22-point win. Thanks to the volunteers who set the posts, ran water and kept the scores.',
    link: 'schedule',
    cta: 'See the schedule',
  },
  {
    id: 'first-kick',
    label: 'Training',
    days: -4,
    art: 'team',
    title: 'Your first footy session, from boots to bounce',
    intro:
      'Never held a Sherrin? You’ll be in good company. Our first few drills are a chance to learn a kick, a catch and a handball with a teammate.',
    text: 'Bring water, running shoes or cleats, and clothes you can move in. We bring the footballs. Arrive ten minutes early and look for the red, white and blue guernseys.',
    end: 'Tell us it’s your first session and we’ll introduce you to a training partner. If you’d prefer to watch a few drills before joining in, that works too.',
    link: 'join',
    cta: 'Try a session',
  },
  {
    id: 'pride',
    label: 'Community',
    days: -12,
    art: 'club',
    title: 'Red, white and blue at Denver Pride',
    intro:
      'The Bulldogs traded the oval for the streets of Denver to join the city’s Pride celebrations.',
    text: 'Players, friends and alumni took turns carrying the club banner and chatting with people who wanted to know how an Australian football club ended up in Colorado.',
    end: 'If we met you along the route, come say hello at training. Both programs welcome beginners, and there’s room on the sidelines for supporters and volunteers too.',
    link: 'club',
    cta: 'Get to know the club',
  },
]
export function News({ preview = false }: { preview?: boolean }) {
  const { today } = useClub()
  return (
    <>
      {!preview && <Banner title="Club news" kicker="Denver Bulldogs" art="game" />}
      <section className="db-light">
        <div className="db-wrap db-section">
          {preview && <SectionHead title="Latest news" link="news" label="All news" />}
          <div className="db-grid">
            {articles.map((a) => (
              <a className="db-story" key={a.id} href={site('news/' + a.id)}>
                <div>
                  <img loading="lazy" alt="" src={image(a.art)} />
                </div>
                <div className="db-meta">
                  {a.label}
                  <span>{when(offset(today, a.days), true)}</span>
                </div>
                <h3>
                  {a.title}
                  <ArrowUpRight />
                </h3>
              </a>
            ))}
          </div>
        </div>
      </section>
    </>
  )
}
export function Story({ id }: { id: string }) {
  const a = articles.find((a) => a.id === id)
  const { today } = useClub()
  if (!a) return <News />
  return (
    <article className="db-article db-wrap db-section">
      <a className="db-link" href={site('news')}>
        <ArrowLeft />
        All news
      </a>
      <div className="db-meta">
        {a.label}
        <span>{when(offset(today, a.days), true)}</span>
      </div>
      <h1 className="db-title">{a.title}</h1>
      <img alt="" src={image(a.art)} />
      <p>{a.intro}</p>
      <p>{a.text}</p>
      <p>{a.end}</p>
      <a className="db-button" href={site(a.link)}>
        {a.cta}
        <ArrowRight />
      </a>
    </article>
  )
}
export function Logos() {
  const { s } = useClub()
  const active = s.sponsors.filter((x) => x.stage === 'Active')
  if (!active.length) return null
  return (
    <div className="db-logos">
      {active.map((x) => {
        const Icon =
          (
            { s0: Building2, s1: Beer, s2: Activity, s3: Mountain, s4: Coffee } as Record<
              string,
              typeof Coffee
            >
          )[x.id] || Mountain
        return (
          <div key={x.id}>
            <Icon />
            {x.name}
          </div>
        )
      })}
    </div>
  )
}
export function Home() {
  return (
    <>
      <Hero />
      <NextMatch />
      <News preview />
      <EventCards preview />
      <Invite />
      <section className="db-wrap db-section">
        <SectionHead title="Our partners" link="partners" label="Partner with us" />
        <Logos />
      </section>
    </>
  )
}
export function Club() {
  return (
    <>
      <Banner title="Our club" kicker="Est. 1997" art="game" />
      <section className="db-wrap db-section db-split">
        <div className="db-prose">
          <h2 className="db-title">A home for footy in the Rockies</h2>
          <p>
            Back in 1997, a group of footballers in Denver wanted a place to play the Australian game.
            Today, our volunteer-run club fields men’s and women’s teams in the United States Australian
            Football League.
          </p>
          <p>
            Some of us grew up playing in Australia. Others picked up a football for the first time in
            City Park. We train together, travel together and take turns setting up the oval on game day.
          </p>
          <a className="db-link" href={site('teams')}>
            Meet the teams <ArrowRight />
          </a>
        </div>
        <img alt="The Bulldogs gathered on the oval" src={image('game')} />
      </section>
      <section className="db-light">
        <div className="db-wrap db-section db-split">
          <img alt="Bulldogs at Denver Pride" src={image('club')} />
          <div className="db-prose">
            <h2 className="db-title">Beyond the oval</h2>
            <p>
              The people who run the scoreboard, welcome a new player or plan a fundraiser keep the
              Bulldogs playing. You can be part of the club without pulling on a guernsey.
            </p>
            <p>
              Come along to a social or a home game and introduce yourself. For local businesses, a
              partnership helps cover equipment and travel.
            </p>
            <div className="db-buttons">
              <a className="db-button" href={site('events')}>
                Club events <ArrowRight />
              </a>
              <a className="db-link" href={site('partners')}>
                Partnerships <ArrowRight />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="db-wrap db-section db-split">
        <div className="db-prose">
          <h2 className="db-title">What is footy?</h2>
          <p>
            Australian rules football is played on a big oval with four posts at each end. Players run,
            kick and handball to move the ball up the ground. A clean catch from a kick of at least 15
            metres is a mark, giving the player a chance to stop and take a free kick.
          </p>
          <p>
            Watch the two tall posts in the middle. Kick the ball cleanly between them for a goal worth
            six points. Send it between a tall post and a smaller outside post for a behind worth one.
          </p>
          <a href={site('schedule')} className="db-link">
            Catch a match <ArrowRight />
          </a>
        </div>
        <img alt="Red Australian rules football on the grass" src={image('team')} />
      </section>
      <Invite />
    </>
  )
}
export function Teams() {
  const [team, select] = useState(0)
  const program = programs[team]
  const next = useSchedule().find(training)
  return (
    <>
      <Banner title="Our teams" kicker="Denver Bulldogs" art={team ? 'mark' : 'footy'} />
      <section className="db-wrap db-section">
        <div className="db-filter">
          {programs.map((name, i) => (
            <button key={name} onClick={() => select(i)} aria-pressed={team === i}>
              {name} team
            </button>
          ))}
        </div>
        <div className="db-split">
          <div className="db-prose">
            <h2 className="db-title">{program} football</h2>
            <p>
              {team
                ? 'Our women won six consecutive national titles from 2010 to 2015. New players train alongside experienced teammates, working on everything from the first handball to moving the ball out of defence.'
                : 'The men’s program won its first national premiership in 2000. With firsts and reserves, there’s a place to develop your game whether you’re learning the drop punt or returning to competition.'}
            </p>
            <p>
              We train together during the week and play local fixtures and travel games on weekends. The
              season builds to the USAFL National Championships in October.
            </p>
            <a className="db-button" href={site('join/' + (team ? 'women' : 'men'))}>
              Play with us <ArrowRight />
            </a>
          </div>
          <div className="db-panel">
            {next && (
              <>
                <span className="db-label">Next session</span>
                <h3>{next.title}</h3>
                <WhenWhere event={next} />
              </>
            )}
            <a className="db-link" href={site('schedule')}>
              Schedule & results
              <ArrowRight />
            </a>
          </div>
        </div>
      </section>
    </>
  )
}
