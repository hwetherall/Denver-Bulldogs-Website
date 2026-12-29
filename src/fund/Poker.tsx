import { useState } from 'react'
import {
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Plus,
  Trash2,
  Spade,
  Shuffle,
  ArrowRight,
} from 'lucide-react'
import { useClub } from '../club'
import { Panel, Table, Modal, Empty, Summary, Filter } from '../ui'
import { owners } from '../data'
import { activeGuests, resetClock, type Level, type Guest } from './model'
import { clockNow, duration, seating } from './engine'
import { Sponsors } from './Artwork'
import { useEvent } from './store'
import { DisplayButtons, useNow } from './Cup'
import { NumberBox } from './Planning'
export const disclaimer =
  'Illustrative social event only, subject to Colorado regulatory review. No wagering, paid chips or monetary payouts. Participation is complimentary. Donated non-cash prizes require approval.'
export function Poker() {
  const { event: e, save, view, open } = useEvent()
  const { show } = useClub()
  const [focus, select] = useState(1)
  const now = useNow()
  const active = activeGuests(e)
  const players = active.filter((g) => !g.out)
  const tables = Array.from(new Set(players.map((g) => g.table))).sort()
  const final = players.length > 0 && players.length <= 10
  const clock = clockNow(e.levels, e.clock, now),
    lvl = e.levels[clock.level],
    next = e.levels[clock.level + 1]
  const running = !!e.clock.started && !clock.ended
  const display = view === 'display'
  const blinds = (l?: Level) => (l ? (l.rest ? 'Break' : l.small + ' / ' + l.big) : 'End')
  function play() {
    const timestamp = Date.now()
    const current = clockNow(e.levels, e.clock, timestamp)
    save({
      clock: {
        level: current.level,
        left: current.left,
        started: running || current.ended ? 0 : timestamp,
      },
    })
  }
  function move() {
    if (next)
      save({
        clock: { level: clock.level + 1, left: next.minutes * 60, started: running ? Date.now() : 0 },
      })
  }
  function seat(g: Guest, table: number, seat: number) {
    save(
      {
        guests: e.guests.map((x) =>
          x.id === g.id
            ? { ...x, table, seat }
            : !x.out && x.table === table && x.seat === seat
              ? { ...x, table: g.table, seat: g.seat }
              : x,
        ),
      },
      'Seating updated',
    )
    select(table)
  }
  function eliminate(g: Guest) {
    const guests = e.guests.map((x) => (x.id === g.id ? { ...x, out: players.length } : x))
    save(
      { guests: players.length === 11 ? seating({ ...e, guests }) : guests },
      g.name + ' finished in position ' + players.length,
    )
    if (players.length === 11) select(1)
  }
  const sorted = active.filter((x) => x.out).sort((a, b) => a.out - b.out)
  const undo = () => {
    const guests = e.guests.map((x) => (x.id === sorted[0]?.id ? { ...x, out: 0 } : x))
    save({ guests: seating({ ...e, guests }) }, 'Elimination reversed')
  }
  const counts = [
    ['Players remaining', players.length + ' / ' + active.length],
    ['Active tables', tables.length],
    ['Next level', blinds(next)],
    ['Next break', clock.until === null ? 'No more breaks' : duration(clock.until)],
  ] as const
  const table = tables.includes(focus) ? focus : tables[0]
  const dealer = 'Dealer · Table ' + table
  const assigned = e.shifts.find((x) => x.job === dealer)
  if (view === 'tables')
    return (
      <div className="stack">
        <Summary
          values={[
            ['Players remaining', players.length],
            ['Active tables', tables.length],
            ['Eliminations', sorted.length],
            [
              'Next consolidation',
              tables.length > 1 ? (tables.length - 1) * 10 + ' players' : 'Final table',
            ],
          ]}
        />
        <div className="split tools">
          <h2>{final ? 'Final table' : 'Table seating'}</h2>
          <div className="actions">
            {sorted.length > 0 && (
              <button className="btn" onClick={undo}>
                <RotateCcw />
                Undo elimination
              </button>
            )}
            <button className="btn" onClick={() => save({ guests: seating(e, true) }, 'Tables redrawn')}>
              <Shuffle />
              Auto-seat
            </button>
            <button
              className="btn primary"
              onClick={() => save({ guests: seating(e) }, 'Players balanced across tables')}
            >
              Consolidate tables
            </button>
          </div>
        </div>
        {!players.length ? (
          <Empty>Register social event participants to allocate seats</Empty>
        ) : (
          <>
            <div className="actions">
              {tables.map((n) => (
                <button
                  className={'btn ' + (n === table ? 'primary' : '')}
                  key={n}
                  onClick={() => select(n)}
                >
                  Table {n} · {players.filter((g) => g.table === n).length}
                </button>
              ))}
            </div>
            <div className="two items-start">
              <Panel
                title={final ? 'Final table' : 'Table ' + table}
                actions={
                  <Filter
                    small
                    label="Dealer"
                    options={['Unassigned', ...owners]}
                    value={assigned?.name || 'Unassigned'}
                    set={(name) =>
                      save({
                        shifts: assigned
                          ? e.shifts.map((x) => (x === assigned ? { ...x, name } : x))
                          : [...e.shifts, { name, job: dealer, hours: 5 }],
                      })
                    }
                  />
                }
              >
                <div className="felt">
                  <Spade />
                  <b>{final ? 'Final table' : 'Table ' + table}</b>
                  {Array.from({ length: 10 }, (_, i) => {
                    const g = players.find((p) => p.table === table && p.seat === i + 1),
                      angle = (i / 5) * Math.PI
                    return (
                      <span
                        key={i}
                        style={{
                          left: 50 + 47 * Math.sin(angle) + '%',
                          top: 50 - 44 * Math.cos(angle) + '%',
                        }}
                        title={g?.name}
                      >
                        <i>{i + 1}</i>
                        {g?.name.split(' ')[0] || 'Open'}
                      </span>
                    )
                  })}
                </div>
                <small>Dealer · {assigned?.name || 'Unassigned'}</small>
              </Panel>
              <Panel title="Seating & eliminations">
                <Table
                  heads={['Player', 'Seat', '']}
                  rows={players
                    .filter((g) => g.table === table)
                    .sort((a, b) => a.seat - b.seat)
                    .map((g) => [
                      g.name,
                      <select
                        className="btn compact"
                        aria-label={g.name + ' seat'}
                        value={g.table + ':' + g.seat}
                        onChange={(v) => {
                          const [t, s] = v.target.value.split(':')
                          seat(g, +t, +s)
                        }}
                      >
                        {Array.from({ length: final ? 10 : 60 }, (_, i) => (
                          <option key={i} value={Math.floor(i / 10) + 1 + ':' + ((i % 10) + 1)}>
                            T{Math.floor(i / 10) + 1} · {(i % 10) + 1}
                          </option>
                        ))}
                      </select>,
                      <button
                        className="link red"
                        disabled={players.length <= 1}
                        onClick={() => eliminate(g)}
                      >
                        Eliminate
                      </button>,
                    ])}
                />
                <small className="mt-4">Selecting an occupied seat swaps both players.</small>
              </Panel>
            </div>
          </>
        )}
        <Panel title="Player leaderboard">
          <Table
            heads={['Place', 'Participant', 'Status']}
            rows={[...players, ...sorted].map((g) => [
              g.out || (players.length === 1 ? '1' : '—'),
              g.name,
              g.out ? 'Eliminated' : players.length === 1 ? 'Champion' : 'Playing · Table ' + g.table,
            ])}
          />
        </Panel>
      </div>
    )
  return (
    <div className={display ? 'venue emerald' : 'stack'}>
      {display ? (
        <div className="split">
          <h1>{e.title}</h1>
          <DisplayButtons display />
        </div>
      ) : (
        <div className="split">
          <small>Texas Hold’em · Social tournament · No monetary payouts</small>
          <div className="actions">
            <button className="btn" onClick={() => show('fund-levels')}>
              Edit levels & breaks
            </button>
            <button className="link" onClick={() => open(e.id, 'tables')}>
              Manage tables
              <ArrowRight />
            </button>
          </div>
        </div>
      )}
      <section className="poker-clock">
        <div className="clock-kicker">
          <Spade />{' '}
          {clock.ended
            ? 'Clock complete'
            : lvl.rest
              ? 'Scheduled break'
              : 'Blind level ' + e.levels.slice(0, clock.level + 1).filter((x) => !x.rest).length}{' '}
          <Spade />
        </div>
        <strong aria-live="off">{duration(clock.left)}</strong>
        <h2>{lvl.rest ? 'Break' : blinds(lvl)}</h2>
        <div className="clock-track">
          <i style={{ width: (100 * clock.left) / (lvl.minutes * 60) + '%' }} />
        </div>
        <div className="clock-grid">
          {counts.map(([label, v]) => (
            <div key={label}>
              <small>{label}</small>
              <b>{v}</b>
            </div>
          ))}
        </div>
        <div className="actions justify-center">
          <button className="btn" onClick={() => save({ clock: resetClock(e.levels) })}>
            <RotateCcw />
            Reset
          </button>
          <button className="btn clock-go" disabled={clock.ended} onClick={play}>
            {running ? <Pause /> : <Play />}
            {running ? 'Pause' : 'Start'}
          </button>
          <button className="btn" disabled={!next} onClick={move}>
            Next level
            <SkipForward />
          </button>
        </div>
        {final && <p>Final table · {players.map((g) => g.name).join(' · ')}</p>}
        <Sponsors e={e} />
      </section>
      {!display && <small>{disclaimer}</small>}
    </div>
  )
}
export function Levels() {
  const { event: e, save } = useEvent()
  const { close } = useClub()
  const [levels, set] = useState(e.levels)
  const edit = (i: number, v: Partial<Level>) =>
    set(levels.map((x, j) => (i === j ? { ...x, ...v } : x)))
  const invalid =
    levels.every((x) => x.rest) ||
    levels.some((l) => !l.minutes || (!l.rest && (!l.small || l.big <= l.small)))
  return (
    <Modal title="Levels & breaks" wide>
      <div className="stack">
        <small>
          Use tournament units only. Saving resets the clock and closes public registration for renewed
          approval. Each level must last at least one minute.
        </small>
        {levels.map((x, i) => (
          <div className="level-row" key={i}>
            <b>{i + 1}</b>
            <select
              className="btn"
              aria-label={'Interval ' + (i + 1)}
              value={x.rest ? 'Break' : 'Level'}
              onChange={(v) => edit(i, { rest: v.target.value === 'Break', small: 25, big: 50 })}
            >
              <option>Level</option>
              <option>Break</option>
            </select>
            <NumberBox
              label="Minutes"
              unit=""
              value={x.minutes}
              onChange={(minutes) => edit(i, { minutes })}
            />
            {!x.rest ? (
              <>
                <NumberBox
                  label="Small"
                  unit=""
                  value={x.small}
                  onChange={(small) => edit(i, { small })}
                />
                <NumberBox label="Big" unit="" value={x.big} onChange={(big) => edit(i, { big })} />
              </>
            ) : (
              <span className="col-span-2" />
            )}
            <button
              className="icon-btn"
              aria-label={'Remove interval ' + (i + 1)}
              onClick={() => set(levels.filter((_, j) => j !== i))}
            >
              <Trash2 />
            </button>
          </div>
        ))}
        {invalid && (
          <small className="red">
            Include a playing level, valid minutes and a big blind above the small blind.
          </small>
        )}
        <div className="submit-row actions">
          <button
            className="btn"
            onClick={() => set([...levels, { minutes: 20, rest: false, small: 50, big: 100 }])}
          >
            <Plus />
            Level
          </button>
          <button
            className="btn"
            onClick={() => set([...levels, { minutes: 10, rest: true, small: 0, big: 0 }])}
          >
            <Plus />
            Break
          </button>
          <button
            disabled={invalid}
            className="btn primary ml-auto"
            onClick={() => {
              save(
                { levels, clock: resetClock(levels), approval: '', published: false },
                'Clock saved · review the new event format',
              )
              close()
            }}
          >
            Save structure
          </button>
        </div>
      </div>
    </Modal>
  )
}
