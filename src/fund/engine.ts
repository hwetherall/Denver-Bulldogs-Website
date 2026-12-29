import {
  competitors,
  activeGuests,
  type Fund,
  type Guest,
  type Score,
  type Level,
  type TimeState,
} from './model'
export type Match = {
  id: string
  round: number
  index: number
  number: number
  a?: Guest
  b?: Guest
  aLabel: string
  bLabel: string
  score?: Score
  time: string
  station: number
  winner?: Guest
}
export const groupLetter = (i: number) => String.fromCharCode(65 + i)
export const rounds = [
  'Group stage',
  'Round of 32',
  'Round of 16',
  'Quarter-finals',
  'Semi-finals',
  'Grand final',
]
const pairs = [
  [0, 1],
  [2, 3],
  [0, 2],
  [1, 3],
  [0, 3],
  [1, 2],
]
export function shuffle<T>(items: T[]) {
  const copy = items.slice()
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}
export const timeOf = (str: string, add = 0) => {
  const [h, m] = str.split(':').map(Number)
  const t = h * 60 + m + add
  return String(Math.floor(t / 60) % 24).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0')
}
export function cup(e: Fund) {
  const players = competitors(e),
    draw = e.draw.map((id) => players.find((g) => g.id === id))
  const games: Match[] = []
  function create(
    id: string,
    round: number,
    index: number,
    a: Guest | undefined,
    b: Guest | undefined,
    aLabel: string,
    bLabel: string,
  ) {
    const stored = e.scores[id]
    const score =
      stored && a && b && (!stored.a || stored.a === a.id) && (!stored.b || stored.b === b.id)
        ? stored
        : undefined
    const number = round ? games.length : Math.floor(index / 6) + (index % 6) * 16
    const wave = round ? [0, 16, 18, 20, 22, 26][round] + Math.floor(index / 8) : Math.floor(number / 8)
    const fallback = { station: (number % 8) + 1, time: timeOf(e.time, 30 + wave * 15) }
    const m: Match = {
      id,
      round,
      index,
      a,
      b,
      aLabel,
      bLabel,
      score,
      number: number + 1,
      ...(e.schedule[id] || fallback),
      winner:
        score && !score.live && score.home !== score.away
          ? score.home > score.away
            ? a
            : b
          : undefined,
    }
    games.push(m)
    return m
  }
  const groups = Array.from({ length: 16 }, (_, g) => {
    const roster = draw.slice(g * 4, g * 4 + 4)
    const matches = pairs.map(([i, j], k) =>
      create(
        'g' + (6 * g + k),
        0,
        6 * g + k,
        roster[i],
        roster[j],
        'Player ' + (i + 1),
        'Player ' + (j + 1),
      ),
    )
    const rows = roster
      .filter((p): p is Guest => !!p)
      .map((p) => {
        let played = 0,
          won = 0,
          tied = 0,
          gf = 0,
          ga = 0
        for (const m of matches) {
          if ((p !== m.a && p !== m.b) || !m.score || m.score.live) continue
          const home = m.a === p,
            a = home ? m.score.home : m.score.away,
            b = home ? m.score.away : m.score.home
          played++
          gf += a
          ga += b
          if (a > b) won++
          if (a === b) tied++
        }
        return { p, played, won, tied, gf, gd: gf - ga, pts: won * 3 + tied }
      })
      .sort((a, b) => b.pts - a.pts || b.gd - a.gd || b.gf - a.gf || a.p.team.localeCompare(b.p.team))
    return { matches, rows, complete: matches.every((m) => m.score && !m.score.live) }
  })
  const knockout: Match[][] = []
  for (let round = 1; round <= 5; round++) {
    const prev = knockout[round - 2]
    const matches = Array.from({ length: 32 / 2 ** round }, (_, i) => {
      const a = i,
        b = i ^ 1
      const first = round === 1
      return create(
        'k' + round + '-' + i,
        round,
        i,
        first ? (groups[a].complete ? groups[a].rows[0]?.p : undefined) : prev[2 * i].winner,
        first ? (groups[b].complete ? groups[b].rows[1]?.p : undefined) : prev[2 * i + 1].winner,
        first ? 'Winner ' + groupLetter(a) : 'Winner M' + prev[2 * i].number,
        first ? 'Runner-up ' + groupLetter(b) : 'Winner M' + prev[2 * i + 1].number,
      )
    })
    knockout.push(matches)
  }
  return { groups, knockout, games, final: games.at(-1)! }
}
export function record(e: Fund, m: Match, score?: Score) {
  const scores = { ...e.scores }
  if (score) scores[m.id] = score
  else delete scores[m.id]
  // The participant IDs are part of every saved result. Cascade corrections only down changed paths.
  for (const game of cup({ ...e, scores }).games) if (!game.score) delete scores[game.id]
  return scores
}
export function seating(e: Fund, random = false, excluded = '') {
  const remaining = activeGuests(e).filter((g) => !g.out && g.id !== excluded)
  const list = random ? shuffle(remaining) : remaining
  const tables = Math.max(1, Math.ceil(list.length / 10))
  return e.guests.map((g) => {
    const i = list.indexOf(g)
    return i < 0 ? g : { ...g, table: 1 + (i % tables), seat: 1 + Math.floor(i / tables) }
  })
}
export function clockNow(levels: Level[], clock: TimeState, now: number) {
  let left = clock.left - (clock.started ? Math.max(0, Math.floor((now - clock.started) / 1000)) : 0),
    level = clock.level
  while (left <= 0 && level < levels.length - 1) {
    level++
    left += levels[level].minutes * 60
  }
  let until = left
  for (let n = level + 1; n < levels.length; n++) {
    if (levels[n].rest) break
    until += levels[n].minutes * 60
  }
  return {
    left: Math.max(0, left),
    level,
    until: levels.slice(level + 1).some((x) => x.rest) ? until : null,
    ended: left <= 0,
  }
}
export const duration = (seconds: number) =>
  [...(seconds >= 3600 ? [Math.floor(seconds / 3600)] : []), Math.floor(seconds / 60) % 60, seconds % 60]
    .map((n) => String(n).padStart(2, '0'))
    .join(':')
