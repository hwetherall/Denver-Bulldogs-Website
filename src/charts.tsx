import { useId, useState } from 'react'
import {
  ResponsiveContainer,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  BarChart,
  Bar,
  Line,
  ComposedChart,
} from 'recharts'
import {
  active,
  attendanceAvg,
  cash,
  money,
  pct,
  retention,
  sponsorRevenue,
  stages,
  pipeline,
  type Season,
  type Prospect,
} from './data'
import { useClub } from './club'
import { Filter, Panel, LinkButton } from './ui'
export const blue = '#2466ef',
  red = '#ef4659',
  muted = '#9db7e8'
export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul']
export const metricNames = [
  'Active Members',
  'Recruitment Pipeline',
  'Avg. Attendance',
  'Sponsorship Revenue',
  'Cash Balance',
  'Member Retention',
]
export function metrics(s: Season) {
  return [
    active(s).length,
    pipeline(s).length,
    attendanceAvg(s),
    sponsorRevenue(s),
    cash(s),
    retention(s),
  ]
}
export const targets = [130, 50, 55, 40000, 60000, 90]
export const format = (k: number, v: number) =>
  k === 3 || k === 4 ? money(v) : v + (k === 5 ? '%' : '')
export function trends(s: Season) {
  const vals = metrics(s),
    current = s.year === 2027
  return [
    current ? [58, 72, 77, 91, 96, 105, vals[0]] : [45, 54, 63, 67, 80, 86, vals[0]],
    [13, 18, 25, 23, 30, 32, vals[1]],
    [22, 28, 34, 41, 38, 43, vals[2]],
    [5000, 10000, 12500, 17500, 22500, 27500, vals[3]],
    [30300, 29700, 36400, 40900, 39800, 45300, vals[4]],
    [63, 68, 71, 76, 74, 81, vals[5]],
  ]
}
const sparklines = [
  [0, 3, 3, 9, 6, 10, 18, 16, 17, 25, 26, 21, 23, 26, 33, 34, 32, 39, 44],
  [4, 7, 12, 8, 9, 17, 16, 24, 21, 13, 19, 17, 21, 29, 27, 32, 29, 34, 39],
  [5, 8, 6, 14, 12, 22, 15, 10, 19, 21, 19, 25, 32, 29, 24, 30, 28, 36, 37],
  [3, 4, 5, 13, 15, 12, 14, 14, 23, 24, 23, 29, 26, 28, 36, 37, 33, 38, 40],
  [3, 10, 8, 13, 18, 12, 13, 11, 14, 20, 22, 20, 26, 30, 26, 28, 35, 34, 40],
  [8, 5, 14, 10, 8, 19, 21, 18, 20, 30, 23, 19, 27, 25, 32, 29, 34, 38, 37],
]
export function Spark({ index }: { index: number }) {
  const points = sparklines[index].map((h, i) => [i * 10, 47 - h])
  const line = points
    .slice(1)
    .reduce(
      (d, [x, y], i) =>
        d + ' C ' + (x - 4.5) + ' ' + points[i][1] + ', ' + (x - 5.5) + ' ' + y + ', ' + x + ' ' + y,
      'M0 ' + points[0][1],
    )
  return (
    <svg className="spark" aria-hidden="true" viewBox="0 0 180 52" preserveAspectRatio="none">
      <defs>
        <linearGradient id={'s' + index} x2="0" y2="1">
          <stop stopColor={blue} stopOpacity=".19" />
          <stop offset="1" stopColor={blue} stopOpacity=".015" />
        </linearGradient>
      </defs>
      <path d={line + ' V52 H0Z'} fill={'url(#s' + index + ')'} />
      <path d={line} stroke={blue} strokeWidth={2} fill="none" vectorEffect="non-scaling-stroke" />
    </svg>
  )
}
export type DataPoint = { label: string; value: number; prev?: number }
export function Plot({
  data,
  names,
  color = blue,
  bar = false,
  dollars = false,
  height = 210,
  secondColor,
  percent = false,
}: {
  data: DataPoint[]
  names: string[]
  color?: string
  bar?: boolean
  dollars?: boolean
  height?: number
  secondColor?: string
  percent?: boolean
}) {
  const id = useId()
  const axis = { axisLine: false, tickLine: false, tick: { fill: 'var(--muted)', fontSize: 12 } }
  const second = secondColor || (bar ? red : muted)
  const Component = bar ? BarChart : ComposedChart
  return (
    <div className="plot">
      {names.length > 1 && (
        <div className="legend">
          {names.map((n, i) => (
            <span key={n}>
              <i className={i && !bar ? 'dash' : ''} style={{ color: i ? second : color }} />
              {n}
            </span>
          ))}
        </div>
      )}
      <div style={{ height, width: '100%', minWidth: 0 }}>
        <ResponsiveContainer width="100%" height="100%" minWidth={1}>
          <Component data={data} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={color} stopOpacity=".16" />
                <stop offset="100%" stopColor={color} stopOpacity=".01" />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="var(--grid)" strokeDasharray="4 4" />
            <XAxis
              {...axis}
              dataKey="label"
              tickMargin={12}
              minTickGap={8}
              padding={bar ? {} : { left: 4, right: 3 }}
            />
            <YAxis
              {...axis}
              width={dollars ? 54 : 35}
              tickMargin={9}
              tickCount={5}
              domain={[0, 'auto']}
              tickFormatter={(n) =>
                dollars ? '$' + (n >= 1000 ? n / 1000 + 'k' : n) : n + (percent ? '%' : '')
              }
            />
            <Tooltip
              cursor={bar ? { fill: 'var(--soft)' } : { stroke: 'var(--muted)', strokeDasharray: '3 3' }}
              contentStyle={{
                backgroundColor: 'var(--panel)',
                color: 'var(--ink)',
                borderRadius: 8,
                border: '1px solid var(--border)',
                fontSize: 13,
              }}
              formatter={(n) => (dollars ? money(Number(n)) : n + (percent ? '%' : ''))}
            />
            {bar ? (
              <Bar
                name={names[0]}
                dataKey="value"
                fill={color}
                maxBarSize={25}
                radius={[4, 4, 0, 0]}
                isAnimationActive={false}
              />
            ) : (
              <Area
                type="monotone"
                name={names[0]}
                dataKey="value"
                stroke={color}
                strokeWidth={2.8}
                fill={'url(#' + id + ')'}
                isAnimationActive={false}
                dot={{ r: 3.7, strokeWidth: 2, stroke: 'var(--panel)', fill: color }}
              />
            )}
            {names[1] &&
              (bar ? (
                <Bar
                  dataKey="prev"
                  name={names[1]}
                  fill={second}
                  maxBarSize={25}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              ) : (
                <Line
                  type="monotone"
                  name={names[1]}
                  dataKey="prev"
                  stroke={second}
                  strokeDasharray="6 5"
                  strokeWidth={2.25}
                  dot={false}
                  isAnimationActive={false}
                />
              ))}
          </Component>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
export function TrendPanel({ training = false }: { training?: boolean }) {
  const { s } = useClub(),
    [period, set] = useState('This season')
  const idx = training ? 2 : 0
  const past = training ? [17, 24, 23, 32, 35, 37, 41] : [45, 54, 63, 67, 80, 86, 97]
  const values = trends(s)[idx]
  const data = months
    .map((label, i) => ({ label, value: values[i], prev: s.year === 2027 ? past[i] : past[i] - 9 }))
    .slice(period === 'Last 3 months' ? -3 : period === 'Last 6 months' ? -6 : 0)
  return (
    <Panel
      title={training ? 'Training Attendance' : 'Membership Growth'}
      className="chart-panel"
      actions={
        <Filter
          small
          label="Chart range"
          options={['This season', 'Last 6 months', 'Last 3 months']}
          set={set}
          value={period}
        />
      }
    >
      <Plot
        data={data}
        names={[s.year + ' Season', s.year - 1 + ' Season']}
        bar={training}
        height={210}
        secondColor={training ? '#b8cafb' : '#93a7c8'}
      />
    </Panel>
  )
}
export function Funnel({ prospects }: { prospects: Prospect[] }) {
  const { go, show } = useClub()
  const totals = stages.map((_, i) => prospects.filter((p) => p.stage >= i).length)
  return (
    <Panel
      className="funnel-panel"
      title="Recruitment Funnel"
      actions={<LinkButton onClick={() => go(1)}>View pipeline</LinkButton>}
    >
      <div className="funnel">
        {stages.map((stage, i) => {
          const w = totals[0] ? Math.sqrt(totals[i] / totals[0]) * 100 : 0,
            bottom = i === 6 ? Math.max(0, w - 6) : Math.sqrt(totals[i + 1] / (totals[0] || 1)) * 100
          const a = 50 - w / 2,
            b = 50 - bottom / 2
          return (
            <button key={stage} onClick={() => show('stage', i)} title={'View all who reached ' + stage}>
              <i
                style={{
                  background: [
                    '#1542b2',
                    '#1c55d4',
                    '#2869f1',
                    '#4886f8',
                    '#6a9fff',
                    '#91baff',
                    '#b5d1ff',
                  ][i],
                  clipPath:
                    'polygon(' + a + '% 0,' + (100 - a) + '% 0,' + (100 - b) + '% 100%,' + b + '% 100%)',
                }}
              />
              <span>{stage}</span>
              <b>{totals[i]}</b>
              <span>{pct(totals[i], totals[0])}%</span>
            </button>
          )
        })}
      </div>
    </Panel>
  )
}
