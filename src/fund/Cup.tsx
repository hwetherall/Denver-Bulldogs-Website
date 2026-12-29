import { useState, useEffect } from 'react'
import {
  Trophy,
  Shuffle,
  Check,
  ChevronRight,
  Maximize2,
  ExternalLink,
  Monitor,
  ChevronLeft,
  ArrowRight,
} from 'lucide-react'
import { useClub } from '../club'
import { timeLabel } from '../data'
import { Modal, Field, Panel, Table, Tag, Empty, Filter, formValues } from '../ui'
import { cup, rounds, groupLetter, record, shuffle, duration, type Match } from './engine'
import { competitors } from './model'
import { useEvent } from './store'
import { Sponsors } from './Artwork'

export function useNow() {
  const [now, set] = useState(Date.now)
  useEffect(() => {
    const id = setInterval(() => set(Date.now()), 500)
    return () => clearInterval(id)
  }, [])
  return now
}
export function DisplayButtons({ display }: { display: boolean }) {
  const { open, event: e } = useEvent()
  if (!display)
    return (
      <div className="display-link">
        <button className="btn" onClick={() => open(e.id, 'display')}>
          <Monitor />
          Venue display
        </button>
        <a
          className="btn"
          aria-label="Open display in a new tab"
          title="Open display in a new tab"
          href={'#fundraising/' + e.id + '/display'}
          target="_blank"
          rel="noreferrer"
        >
          <ExternalLink />
        </a>
      </div>
    )
  return (
    <div className="actions display-controls">
      <button
        className="btn"
        onClick={async () => {
          if (document.fullscreenElement) await document.exitFullscreen()
          open(e.id, e.type === 0 ? 'bracket' : 'clock')
        }}
      >
        <ChevronLeft />
        Workspace
      </button>
      {document.fullscreenEnabled && (
        <button
          className="btn"
          onClick={() =>
            document.fullscreenElement
              ? document.exitFullscreen()
              : document.documentElement.requestFullscreen()
          }
        >
          <Maximize2 />
          Toggle full screen
        </button>
      )}
    </div>
  )
}
function nation(g: Match['a'], fallback: string) {
  return g?.team || g?.name || fallback
}
function Fixture({ m }: { m: Match }) {
  const { show } = useClub()
  return (
    <button
      className={'fixture ' + (m.score?.live ? 'is-live' : '')}
      onClick={() => show('fund-score', '', m.id)}
      title={m.a && m.b ? m.a.name + ' vs ' + m.b.name : 'Set time and station'}
    >
      <small>
        <span>
          M{m.number} · S{m.station}
        </span>
        <span>{m.score?.live ? '● LIVE' : m.score ? 'FT' : timeLabel(m.time)}</span>
      </small>
      {[m.a, m.b].map((g, i) => (
        <span className={m.winner && m.winner === g ? 'winner' : !g ? 'tbc' : ''} key={i}>
          <span>{nation(g, i ? m.bLabel : m.aLabel)}</span>
          <b>{m.score ? (i ? m.score.away : m.score.home) : '–'}</b>
        </span>
      ))}
    </button>
  )
}
function Standings({ group }: { group: ReturnType<typeof cup>['groups'][number] }) {
  return (
    <Table
      heads={['Nation', 'P', 'W', 'D', 'GD', 'Pts']}
      rows={group.rows.map(({ p, played, won, tied, gd, pts }, i) => [
        <div className={i < 2 ? 'qualified' : ''}>
          <b>{p.team}</b>
          <small>{p.name}</small>
        </div>,
        played,
        won,
        tied,
        gd > 0 ? '+' + gd : gd,
        <b>{pts}</b>,
      ])}
    />
  )
}
function CupDisplay({ data }: { data: ReturnType<typeof cup> }) {
  const { event: e } = useEvent()
  const now = useNow()
  const [group, choose] = useState(15)
  const live = data.games.filter((m) => m.score?.live)
  const upcoming = data.games.filter((m) => !m.score).sort((a, b) => a.time.localeCompare(b.time))
  const latest = data.games
    .filter((m) => m.score && !m.score.live)
    .slice(-3)
    .reverse()
  const [year, month, date] = e.date.split('-').map(Number),
    [h, m] = data.final.time.split(':').map(Number)
  const mt = new Date(new Date(now).toLocaleString('en-US', { timeZone: 'America/Denver' }))
  const left = Math.max(
    0,
    Math.floor((new Date(year, month - 1, date, h, m).getTime() - mt.getTime()) / 1000),
  )
  return (
    <div className="venue cup-venue">
      <div className="split">
        <div className="actions">
          <img src="/images/crest.png" width={60} alt="" />
          <h1>{e.title}</h1>
        </div>
        <DisplayButtons display />
      </div>
      <div className="venue-banner">
        <div>
          <span className="eyebrow">
            {data.final.winner
              ? 'Tournament champion'
              : 'Grand final · ' + timeLabel(data.final.time) + ' MT'}
          </span>
          <strong>
            {data.final.winner?.team ||
              (left
                ? (left >= 86400 ? Math.floor(left / 86400) + 'd ' : '') + duration(left % 86400)
                : 'Final time')}
          </strong>
        </div>
        <Trophy />
      </div>
      <div className="venue-grids">
        <section>
          <h2>{live.length ? 'Live scores' : 'Latest results'}</h2>
          {(live.length ? live : latest).map((m) => (
            <Fixture key={m.id} m={m} />
          ))}
          {!live.length && !latest.length && <p>Awaiting kickoff</p>}
        </section>
        <section>
          <h2>Up next</h2>
          {upcoming.slice(0, 3).map((m) => (
            <Fixture key={m.id} m={m} />
          ))}
          {!upcoming.length && <p>All fixtures underway or complete</p>}
        </section>
        <section>
          <div className="split">
            <h2>Group {groupLetter(group)}</h2>
            <div className="actions">
              <button
                className="icon-btn"
                aria-label="Previous group"
                onClick={() => choose((group + 15) % 16)}
              >
                <ChevronLeft />
              </button>
              <button
                className="icon-btn"
                aria-label="Next group"
                onClick={() => choose((group + 1) % 16)}
              >
                <ChevronRight />
              </button>
            </div>
          </div>
          <Standings group={data.groups[group]} />
        </section>
      </div>
      <Sponsors e={e} />
    </div>
  )
}
export function Cup() {
  const { event: e, open, view } = useEvent()
  const { show } = useClub()
  const [compact, fit] = useState(false)
  const [index, group] = useState(15),
    [station, setStation] = useState('All stations')
  const data = cup(e)
  const drawn = e.draw.length === 64 && data.groups.every((g) => g.rows.length === 4)
  if (view === 'display') return <CupDisplay data={data} />
  const groupMatches = data.games.filter((m) => !m.round)
  const set = data.groups[index]
  const count = competitors(e).length
  return (
    <div className="stack">
      <div className="split tools">
        <div className="actions">
          <Tag tone="blue">{count} / 64 competitors</Tag>
          <small>
            {groupMatches.filter((m) => m.score && !m.score.live).length} / 96 group results · Eight
            stations
          </small>
        </div>
        <div className="actions">
          <button className="btn" disabled={count !== 64} onClick={() => show('fund-draw')}>
            <Shuffle />
            {drawn ? 'Redraw groups' : 'Draw groups'}
          </button>
          {drawn && data.groups.some((g) => !g.complete) && (
            <button className="btn primary" onClick={() => show('fund-fill')}>
              Finish groups in demo
            </button>
          )}
        </div>
      </div>
      {!drawn ? (
        <Panel>
          <Empty>Register all 64 competitors and draw groups to start.</Empty>
          <button className="link mx-auto" onClick={() => open(e.id, 'registrations')}>
            Manage registrations <ArrowRight />
          </button>
        </Panel>
      ) : view === 'bracket' ? (
        <div className="knockout panel">
          <div className="split">
            <h2>
              <Trophy />
              Knockout bracket
            </h2>
            <div className="actions">
              <button className="btn compact" onClick={() => fit(!compact)}>
                {compact ? 'Show schedule' : 'Compact bracket'}
              </button>
              <small>
                {data.final.winner
                  ? 'Champion · ' + data.final.winner.team
                  : 'Select a fixture to schedule or score it'}
              </small>
            </div>
          </div>
          <div className={'bracket-scroll ' + (compact ? 'bracket-fit' : '')}>
            <div className="bracket-grid">
              {data.knockout.map((matches, i) => (
                <section key={i}>
                  <h3>{rounds[i + 1]}</h3>
                  <div>
                    {matches.map((m) => (
                      <div key={m.id} className="fixture-slot">
                        <Fixture m={m} />
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="group-tabs">
            {data.groups.map((g, i) => (
              <button
                key={i}
                className={'btn ' + (i === index ? 'primary' : '')}
                onClick={() => group(i)}
              >
                {groupLetter(i)}
                {g.complete && <Check />}
              </button>
            ))}
          </div>
          <div className="two items-start">
            <Panel
              title={'Group ' + groupLetter(index) + ' standings'}
              actions={
                <Tag tone={set.complete ? 'green' : 'blue'}>{set.complete ? 'Complete' : 'In play'}</Tag>
              }
            >
              <Standings group={set} />
              <small className="mt-4">
                Top two qualify. Ranked by points, goal difference, goals scored, then nation name.
              </small>
            </Panel>
            <Panel title="Group fixtures">
              <div className="match-grid">
                {set.matches.map((m) => (
                  <Fixture key={m.id} m={m} />
                ))}
              </div>
            </Panel>
          </div>
          <Panel
            title="Station schedule"
            actions={
              <Filter
                label="Station"
                options={['All stations', ...Array.from({ length: 8 }, (_, i) => 'Station ' + (i + 1))]}
                value={station}
                set={setStation}
              />
            }
          >
            <div className="max-h-96 overflow-auto">
              <Table
                heads={['Match', 'Time', 'Station', 'Stage', 'Competitors', 'Result', '']}
                rows={data.games
                  .filter((m) => station === 'All stations' || station === 'Station ' + m.station)
                  .toSorted((a, b) => a.time.localeCompare(b.time) || a.station - b.station)
                  .map((m) => [
                    'M' + m.number,
                    timeLabel(m.time),
                    m.station,
                    m.round ? rounds[m.round] : 'Group ' + groupLetter(Math.floor(m.index / 6)),
                    nation(m.a, m.aLabel) + ' vs ' + nation(m.b, m.bLabel),
                    m.score ? m.score.home + ' – ' + m.score.away : 'Scheduled',
                    <button className="link" onClick={() => show('fund-score', '', m.id)}>
                      Edit
                      <ChevronRight />
                    </button>,
                  ])}
              />
            </div>
          </Panel>
        </>
      )}
    </div>
  )
}
export function ScoreDialog() {
  const { popup, close } = useClub()
  const { event: e, save } = useEvent()
  const [error, err] = useState('')
  const data = cup(e)
  if (popup?.kind === 'fund-draw' || popup?.kind === 'fund-fill') {
    const draw = popup.kind === 'fund-draw'
    return (
      <Modal title={draw ? 'Draw 16 groups?' : 'Complete group fixtures?'}>
        <div className="stack">
          <p>
            {draw
              ? 'Randomly allocate competitors to groups of four. This replaces all existing tournament results and resets the schedule.'
              : 'Assign illustrative final scores to unfinished group matches. This unlocks all qualified pairings in the bracket.'}
          </p>
          <div className="actions justify-end">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button
              className="btn primary"
              onClick={() => {
                if (draw)
                  save(
                    { draw: shuffle(competitors(e).map((g) => g.id)), scores: {}, schedule: {} },
                    'Groups drawn',
                  )
                else {
                  const scores = { ...e.scores }
                  for (const m of data.games.filter((m) => !m.round && (!m.score || m.score.live)))
                    scores[m.id] = {
                      a: m.a!.id,
                      b: m.b!.id,
                      home: m.index % 4,
                      away: (m.index + 2) % 5,
                      live: false,
                    }
                  save({ scores }, 'Group stage completed')
                }
                close()
              }}
            >
              {draw ? 'Draw groups' : 'Complete group stage'}
            </button>
          </div>
        </div>
      </Modal>
    )
  }
  const m = data.games.find((m) => m.id === popup?.extra)!
  const ready = !!m.a && !!m.b
  return (
    <Modal
      title={
        'Match ' +
        m.number +
        ' · ' +
        (m.round ? rounds[m.round] : 'Group ' + groupLetter(Math.floor(m.index / 6)))
      }
    >
      <form
        className="form-grid"
        onSubmit={(ev) => {
          ev.preventDefault()
          const v = formValues(ev.currentTarget)
          const button = (ev.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
          const op = button.value
          const conflict = data.games.find(
            (g) =>
              g.id !== m.id &&
              (g.time === v.time || (op === 'live' && g.score?.live)) &&
              (g.station === +v.station ||
                [m.a, m.b].some((p) => p && (p.id === g.a?.id || p.id === g.b?.id))),
          )
          if (conflict)
            return err(
              'This slot conflicts with match ' + conflict.number + '. Choose another time or station.',
            )
          if (op === 'final' && m.round && +v.home === +v.away)
            return err('A knockout needs a winner. Include the tie-break score.')
          const score =
            op === 'clear'
              ? undefined
              : { a: m.a?.id || '', b: m.b?.id || '', home: +v.home, away: +v.away, live: op === 'live' }
          const scores = op === 'schedule' ? e.scores : record(e, m, score)
          save(
            { scores, schedule: { ...e.schedule, [m.id]: { time: v.time, station: +v.station } } },
            op === 'schedule' ? 'Schedule updated' : 'Tournament updated',
          )
          close()
        }}
      >
        <Field label="Kickoff" name="time" type="time" required defaultValue={m.time} />
        <Field
          label="Gaming station"
          name="station"
          options={Array.from({ length: 8 }, (_, i) => String(i + 1))}
          defaultValue={m.station}
        />
        {ready ? (
          <>
            {[m.a!, m.b!].map((p, i) => (
              <div className="score-field" key={p.id}>
                <b>{p.team}</b>
                <small>{p.name}</small>
                <Field
                  label={i ? 'Away score' : 'Home score'}
                  name={i ? 'away' : 'home'}
                  type="number"
                  min={0}
                  max={99}
                  required
                  defaultValue={i ? m.score?.away || 0 : m.score?.home || 0}
                />
              </div>
            ))}
            <small className="span-all">
              Final scores update qualification. A changed pairing clears its dependent results.
            </small>
          </>
        ) : (
          <p className="span-all">
            {m.a?.team || m.aLabel} vs {m.b?.team || m.bLabel}. Both qualifiers must be decided before
            scoring.
          </p>
        )}
        {error && (
          <div role="alert" className="red span-all">
            {error}
          </div>
        )}
        <div className="actions span-all">
          {m.score && (
            <button className="btn" value="clear">
              Clear result
            </button>
          )}
          <button className="btn" value="schedule">
            Save schedule
          </button>
          {ready && (
            <>
              <button className="btn" value="live">
                Go live
              </button>
              <button className="btn primary" value="final">
                Save result
              </button>
            </>
          )}
        </div>
      </form>
    </Modal>
  )
}
