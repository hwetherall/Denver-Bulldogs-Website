import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { useClub } from '../club'
import { day, type ClubEvent } from '../data'
import { seedFunds, type Fund } from './model'
import { metrics } from './finance'
export const FUND = 13
type Value = {
  events: Fund[]
  calendar: ClubEvent[]
  year: number
  today: string
  event?: Fund
  view: string
  publicView: boolean
  organiser: boolean
  update: (e: Fund, msg?: string) => void
  save: (parts: Partial<Fund>, msg?: string) => void
  open: (id?: string, tab?: string) => void
  publicUrl: (id: string) => string
}
const Context = createContext<Value | null>(null)
export const useFunds = () => useContext(Context)!
export const useEvent = () => {
  const f = useFunds()
  return { ...f, event: f.event! }
}
export function FundProvider({ children }: { children: ReactNode }) {
  const { s, sub, page, can, go, role, popup, toast } = useClub()
  const [key, section, id] = sub.split('/')
  const publicView = page === FUND && key === 'public'
  const year = publicView && [2026, 2027].includes(+section) ? +section : s.year
  const storeKey = 'bulldogs:funds:v1:' + year
  const defaults = () => seedFunds(year, s.members)
  const load = () => {
    try {
      const raw = localStorage.getItem(storeKey)
      if (raw) return JSON.parse(raw) as Fund[]
    } catch {
      /* in-memory fallback */
    }
    return defaults()
  }
  const [events, set] = useState(load)
  useEffect(() => {
    const onChange = (ev: StorageEvent) => {
      if (ev.key === storeKey) set(load())
    }
    const reset = () => {
      try {
        localStorage.removeItem(storeKey)
      } catch {
        /* storage unavailable */
      }
      set(defaults())
    }
    window.addEventListener('storage', onChange)
    window.addEventListener('reset-season', reset)
    return () => {
      window.removeEventListener('storage', onChange)
      window.removeEventListener('reset-season', reset)
    }
  }, [storeKey])
  const event = events.find(
    (e) => e.id === (publicView ? id : popup?.kind.startsWith('fund-') && popup.id ? popup.id : key),
  )
  const calendar: ClubEvent[] = [
    ...s.events,
    ...events
      .filter((e) => e.published || can(FUND))
      .map((e) => ({
        id: 'fund:' + e.id,
        title: e.title,
        date: e.date,
        time: e.time,
        place: e.place,
        type: 'Fundraiser',
        organiser: e.shifts[0]?.name || 'Unassigned',
        budget: metrics(e, true).expense,
        estimate: e.planned,
        guests: [],
        list: [],
      })),
  ]
  function update(value: Fund, msg?: string) {
    const next = events.some((e) => e.id === value.id)
      ? events.map((e) => (e.id === value.id ? value : e))
      : [...events, value]
    set(next)
    try {
      localStorage.setItem(storeKey, JSON.stringify(next))
      if (msg) toast(msg)
    } catch {
      toast('Storage full. Changes last until reload.')
    }
  }
  function save(parts: Partial<Fund>, msg?: string) {
    if (event) update({ ...event, ...parts }, msg)
  }
  function open(id = '', tab = '') {
    go(FUND, id + (tab ? '/' + tab : ''))
  }
  const publicUrl = (id: string) => location.href.split('#')[0] + '#event/' + year + '/' + id
  return (
    <Context.Provider
      value={{
        events,
        year,
        today: day(year),
        event,
        calendar,
        view: section || 'overview',
        organiser: role === 0 && !publicView,
        publicView,
        update,
        save,
        open,
        publicUrl,
      }}
    >
      {children}
    </Context.Provider>
  )
}
