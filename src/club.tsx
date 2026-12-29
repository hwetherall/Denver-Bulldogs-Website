import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { day, seed, owners, roleOwners, type Season } from './data'

export const pages = [
  'Command Centre',
  'Recruitment',
  'Membership',
  'Football Operations',
  'Calendar & Events',
  'Sponsorship',
  'Finance',
  'Merchandise',
  'Council & Governance',
  'Club Archive',
  'Knowledge Base',
  'Website Analytics',
  'Settings',
  'Fundraising',
]
export const routes = [
  'command-centre',
  'recruitment',
  'membership',
  'football',
  'calendar',
  'sponsorship',
  'finance',
  'merchandise',
  'council',
  'archive',
  'knowledge',
  'analytics',
  'settings',
  'fundraising',
]
export const access = [
  pages.map((_, i) => i),
  [0, 2, 3, 4, 9, 10, 12],
  [0, 1, 2, 4, 9, 10, 11, 12],
  [0, 2, 4, 5, 6, 7, 9, 10, 12, 13],
]
type Popup = { kind: string; id: string; extra: string }
type Club = {
  s: Season
  today: string
  role: number
  user: string
  page: number
  website: boolean
  sub: string
  dark: boolean
  notice: string
  popup: Popup | null
  go: (p: number, sub?: string) => void
  show: (kind: string, id?: string | number, extra?: string) => void
  close: () => void
  patch: (values: Partial<Season>, message?: string) => void
  changeYear: (year: number) => void
  setRole: (r: number) => void
  toggleMode: () => void
  toast: (msg: string) => void
  can: (p: number) => boolean
  reset: () => void
}
const context = createContext<Club | null>(null)
export const useClub = () => useContext(context)!
const key = 'bulldogs:v1:'
function read<T>(name: string, init: () => T): T {
  try {
    const raw = localStorage.getItem(key + name)
    if (raw) return JSON.parse(raw)
  } catch {
    /* storage unavailable */
  }
  return init()
}
function save(name: string, data: unknown) {
  try {
    localStorage.setItem(key + name, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}
const loadSeason = (year: number) => read('season' + year, () => seed(year))
export function ClubProvider({ children }: { children: ReactNode }) {
  const [s, set] = useState(() => loadSeason(read('year', () => 2027)))
  const [role, roleState] = useState(() => read('role', () => 0))
  const [dark, theme] = useState(() => read('dark', () => false))
  const [route, navigate] = useState(location.hash)
  const [notice, toast] = useState('')
  const [popup, modal] = useState<Popup | null>(null)
  const [slug, ...rest] = route.slice(1).split('/')
  const website = !slug || slug === 'site'
  const visitor = website || slug === 'event'
  const sub = (slug === 'event' ? ['public', ...rest] : rest).join('/')
  const can = (p: number) => access[role].includes(p)
  const page = slug === 'event' ? 13 : can(routes.indexOf(slug)) ? routes.indexOf(slug) : 0
  function close() {
    modal(null)
  }
  function go(p: number, sub = '') {
    close()
    location.hash = routes[p] + (sub ? '/' + sub : '')
    window.scrollTo(0, 0)
  }
  function show(kind: string, id: string | number = '', extra = '') {
    modal({ kind, id: String(id), extra })
  }
  function setRole(r: number) {
    roleState(r)
    save('role', r)
    close()
    if (!access[r].includes(page) || sub) go(0)
  }
  function changeYear(year: number) {
    set(loadSeason(year))
    save('year', year)
    go(page)
  }
  function patch(values: Partial<Season>, message = '') {
    set((prev) => ({
      ...prev,
      ...values,
      ...(message ? { activity: [message, ...prev.activity].slice(0, 25) } : {}),
    }))
    if (message) toast(message)
  }
  useEffect(() => {
    if (!save('season' + s.year, s))
      toast('Browser storage unavailable. Changes will last until reload.')
  }, [s])
  useEffect(() => {
    const onHash = () => {
      navigate(location.hash)
      window.scrollTo(0, 0)
      close()
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  useEffect(() => {
    const sync = (e: StorageEvent) => {
      if (e.key === key + 'season' + s.year && e.newValue) set(loadSeason(s.year))
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [s.year])
  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => toast(''), 2800)
      return () => clearTimeout(id)
    }
  }, [notice])
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark && !visitor)
    save('dark', dark)
  }, [dark, visitor])
  useEffect(() => {
    if (!website) document.title = visitor ? 'Events · Denver Bulldogs' : pages[page] + ' · Bulldogs OS'
  }, [page, website, visitor])
  return (
    <context.Provider
      value={{
        s,
        today: day(s.year),
        user: owners[roleOwners[role]],
        page,
        website,
        sub,
        role,
        dark,
        notice,
        popup,
        can,
        show,
        close,
        patch,
        go,
        changeYear,
        setRole,
        toggleMode: () => theme(!dark),
        toast,
        reset() {
          window.dispatchEvent(new Event('reset-season'))
          set(seed(s.year))
          go(0)
          toast('Demo season restored')
        },
      }}
    >
      {children}
    </context.Provider>
  )
}
