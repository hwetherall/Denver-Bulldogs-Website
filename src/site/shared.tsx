import { ArrowRight, ArrowUpRight, CalendarDays, MapPin } from 'lucide-react'
import { useClub } from '../club'
import { isListed, timeLabel, type ClubEvent } from '../data'

export const image = (file: string) => '/images/' + file + '.jpg'
export const site = (section = '') => '#site' + (section ? '/' + section : '')
export const longDate = (date: string, short = false) =>
  new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
    weekday: short ? 'short' : 'long',
    month: short ? 'short' : 'long',
    day: 'numeric',
  })
export const fixture = (e: ClubEvent) => e.type === 'Match day' || e.type === 'Nationals'
export const training = (e: ClubEvent) => e.type === 'Training' || e.type === 'Recruitment'
export function useSchedule() {
  const { s, today } = useClub()
  return s.events
    .filter((e) => isListed(e) && e.date >= today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
}
export function WhenWhere({ event: e }: { event: ClubEvent }) {
  return (
    <div className="db-where">
      <span>
        <CalendarDays />
        {longDate(e.date, true)} · {timeLabel(e.time)} MT
      </span>
      <span>
        <MapPin />
        {e.place}
      </span>
    </div>
  )
}
export function SectionHead({ title, link, label }: { title: string; link?: string; label?: string }) {
  return (
    <div className="db-sectionhead">
      <h2 className="db-title">{title}</h2>
      {link && (
        <a className="db-link" href={site(link)}>
          {label}
          <ArrowRight />
        </a>
      )}
    </div>
  )
}
export function Banner({
  title,
  kicker,
  art = 'team',
}: {
  title: string
  kicker: string
  art?: string
}) {
  return (
    <div className={'db-banner db-bg-' + art}>
      <img alt="" src={image(art)} fetchPriority="high" />
      <div className="db-wrap">
        <span className="db-label">{kicker}</span>
        <h1 className="db-title">{title}</h1>
      </div>
    </div>
  )
}
export function Invite() {
  return (
    <section className="db-invite">
      <div className="db-wrap">
        <div>
          <h2 className="db-title">Try footy in Denver</h2>
          <p>New to the game? Come down for a kick at our next training session.</p>
        </div>
        <a className="db-button" href={site('join')}>
          Join the club <ArrowUpRight />
        </a>
      </div>
    </section>
  )
}
