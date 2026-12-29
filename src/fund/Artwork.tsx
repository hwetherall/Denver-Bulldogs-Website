import { useId } from 'react'
import { Trophy, MountainSnow, Shield, Ticket, Spade, Gamepad2, CalendarDays } from 'lucide-react'
import { themeOf, type Fund } from './model'
export function Ball() {
  const id = useId()
  return (
    <svg viewBox="0 0 200 200" className="cup-ball" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="34%" cy="25%" r=".78">
          <stop offset=".08" stopColor="white" />
          <stop offset=".5" stopColor="#f3f5ff" />
          <stop offset=".86" stopColor="#a8affd" />
          <stop offset="1" stopColor="#4653d9" />
        </radialGradient>
      </defs>
      <circle fill={'url(#' + id + ')'} cx="100" cy="100" r="98" />
      <g fill="#10184a" stroke="#10184a" strokeWidth="1.7">
        <path d="M93 63l34 22-11 40-42 1-12-39Z M58 12Q90 -3 116 5L93 20 66 22Z M7 72Q19 39 36 26L41 53 15 78Z M166 30Q190 46 197 87L173 76 156 52Z M5 125L21 120 48 151 47 180Q15 164 5 125Z M159 144L187 122 192 133Q184 161 152 183Z M73 191L103 182 133 192Q102 203 73 191Z" />
        <path
          fill="none"
          opacity=".75"
          d="M62 87L41 53 66 22 M15 78L21 120 M93 63L93 20 M116 5L156 52 M173 76L127 85 M116 125L159 144 M187 122L197 87 M48 151L74 126 M47 180L73 191 M103 182L103 158 74 126 M103 158L116 125 M133 192L152 183"
        />
      </g>
    </svg>
  )
}
export function Artwork({ e, large = false }: { e: Fund; large?: boolean }) {
  const theme = themeOf(e.type)
  const title = e.title.replace(/^Bulldogs /, '')
  return (
    <div className={'event-art ' + theme + (large ? ' art-lg' : '')}>
      <div className="art-graphic" aria-hidden="true">
        {theme === 'cup' ? (
          <>
            <i />
            <i />
            <i />
            <Ball />
          </>
        ) : theme === 'poker' ? (
          <>
            <i>
              {' '}
              A <span>♦</span>
            </i>
            <i>
              A <span>♠</span>
            </i>
            <div className="poker-chip">♠</div>
          </>
        ) : theme === 'alpine' ? (
          <div className="mountain-badge">
            <MountainSnow />
            <span>CO</span>
          </div>
        ) : (
          <Trophy />
        )}
      </div>
      <div className="art-type">
        <span>{e.title.startsWith('Bulldogs ') ? 'Bulldogs' : 'Denver Bulldogs'}</span>
        <b>{title}</b>
      </div>
    </div>
  )
}
export const toolsFor = (type: number) =>
  type === 0
    ? [
        ['bracket', 'Tournament bracket'],
        ['groups', 'Groups & scores'],
      ]
    : type === 1
      ? [
          ['clock', 'Tournament clock'],
          ['tables', 'Tables & leaderboard'],
        ]
      : type === 3
        ? [
            ['rooms', 'Accommodation'],
            ['rides', 'Carpools'],
          ]
        : []
export function Sponsors({ e }: { e: Fund }) {
  return (
    <div className="fund-logos">
      {e.sponsors.map((sp, i) => {
        const Icon = [Shield, MountainSnow, Trophy, Spade, Ticket, Gamepad2, CalendarDays][i % 7]
        return (
          <span key={i} title={sp.placement}>
            <Icon />
            {sp.name}
          </span>
        )
      })}
    </div>
  )
}
