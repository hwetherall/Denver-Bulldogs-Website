export const stages = [
  'New enquiry',
  'Contacted',
  'Training invited',
  'First training attended',
  'Regular attendee',
  'Registered member',
  'Active player',
]
export const nextActions = [
  'Send welcome message',
  'Invite to training',
  'Confirm attendance',
  'Check in after training',
  'Share registration link',
  'Confirm match availability',
  'Check in with coach',
]
export const sources = [
  'Instagram',
  'Google',
  'Member referral',
  'Community event',
  'University outreach',
  'Australian expat community',
  'Walk-in',
  'Club website',
]
export const matchResults = [
  { team: 'Dallas Magpies', date: 'Jul 10', scores: ['W 54–32', 'W 46–31'] },
  { team: 'Golden Gate', date: 'Jun 19', scores: ['L 40–52', 'L 19–25'] },
  { team: 'Austin Crows', date: 'May 22', scores: ['W 62–47', 'W 55–32'] },
]
export const programs = ['Men’s', 'Women’s']
export const roles = ['Council member', 'Coach', 'Recruitment officer', 'Treasurer']
export const council = [
  [
    'Dylan Braun',
    'President',
    'Chair meetings, set club priorities and represent Denver at the league.',
  ],
  [
    'Sophie Bennett',
    'Vice President',
    'Coordinate both football programs and the annual operating plan.',
  ],
  ['Ethan Brooks', 'Treasurer', 'Maintain accounts, settle invoices and report on budgets.'],
  ['Mia Clarke', 'Secretary', 'Record decisions, manage documents and schedule council meetings.'],
  ['Liam Parker', 'Recruitment officer', 'Respond to enquiries and connect new players with mentors.'],
  ['Olivia Chen', 'Head coach', 'Lead selections, training and Nationals preparation.'],
  ['Jack Thompson', 'Commercial lead', 'Manage sponsor relationships and merchandise.'],
  ['Ava Davis', 'Events coordinator', 'Coordinate volunteers, venues and event registrations.'],
]
export const owners = council.map((c) => c[0])
export const roleOwners = [0, 5, 4, 2]
export const money = (n: number) =>
  n.toLocaleString('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
export const pct = (value: number, total: number) => (total ? Math.round((value / total) * 100) : 0)
export const day = (year: number) => year + '-07-' + (year === 2027 ? '12' : '13')
export function offset(date: string, days: number) {
  const d = new Date(date + 'T12:00:00Z')
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}
export const daysBetween = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86400000)
export const when = (date: string, year = false) =>
  date
    ? new Date(date + 'T12:00:00').toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: year ? 'numeric' : undefined,
      })
    : 'Never'
export const nationals = (year: number) => (year === 2027 ? '2027-10-15' : '2026-10-09')
export const timeLabel = (time: string) =>
  new Date('2027-01-01T' + time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })
export const eventTypes = [
  'Training',
  'Match day',
  'Social',
  'Council',
  'Fundraiser',
  'Golf day',
  'Recruitment',
  'Nationals',
]
export const uid = () => Math.random().toString(36).slice(2, 11)
export type Prospect = {
  id: string
  name: string
  program: string
  source: string
  owner: string
  email: string
  enquiry: string
  contact: string
  action: string
  sport: string
  notes: string
  stage: number
  history: { stage: number; date: string }[]
  web: boolean
}
export type Member = {
  id: string
  name: string
  program: string
  email: string
  years: number
  status: string
  paid: boolean
  games: number
  attendance: number
  prior: number
  volunteer: number
  available: string
  emergency: boolean
  squad: string
  position: string
  match: string
  registered: boolean
  travel: boolean
  room: boolean
  notes: string[]
}
export const isListed = (e: ClubEvent) => e.type !== 'Council' && (e.listed ?? /^e[0-9]+$/.test(e.id))
export type ClubEvent = {
  listed?: boolean
  id: string
  title: string
  date: string
  time: string
  place: string
  type: string
  organiser: string
  budget: number
  estimate: number
  guests: string[]
  list: { name: string; done: boolean }[]
}
export type Task = {
  id: string
  title: string
  owner: string
  priority: string
  due: string
  status: number
}
export type Sponsor = {
  enquiry?: { name: string; email: string; message: string }
  id: string
  name: string
  stage: string
  owner: string
  tier: string
  value: number
  renewal: string
  items: { name: string; done: boolean }[]
}
export type Invoice = { id: string; name: string; amount: number; date: string; paid: boolean }
export type Product = { name: string; price: number; cost: number; stock: number; sold: number }
export type Order = {
  size?: string
  email?: string
  id: string
  name: string
  index: number
  quantity: number
  fulfilled: boolean
}
export type Season = {
  year: number
  members: Member[]
  prospects: Prospect[]
  events: ClubEvent[]
  tasks: Task[]
  sponsors: Sponsor[]
  invoices: Invoice[]
  products: Product[]
  orders: Order[]
  announcements: { message: string; program: string; author: string }[]
  selection: Record<string, string[]>
  activity: string[]
  read: string[]
  goals: number[]
  registrations: number
}
const firstM =
  'James Ethan Liam Jack Oliver Noah Mason Lucas Ryan Sam Will Max Thomas Ben Henry Caleb Daniel Leo Cameron Finn Riley Cooper Josh George Hudson Jordan Hayden Jackson Tom Charlie Nathan Luke Archie Aiden Oscar Dylan Patrick Harry Samir Aaron Isaac Miles Louis Chris Marcus Jacob Connor Logan Alex Aaron Xavier Matty Tyler Zach Blake Mitch Brody Andrew David Michael Eric Nathan Cody Austin'.split(
    ' ',
  )
const firstW =
  'Sophie Mia Olivia Ava Emily Zoe Isla Emma Hannah Ellie Grace Lucy Maddie Kate Alice Sophie Ella Brooke Georgia Charlotte Ruby Natalie Sarah Leah Lily Dana Isabella Amy Anna Stella Annika Mei Brooklyn Jules Louisa Jess Maya Nicole Harper Laura Priya Tessa Madison Mary Piper Alexis Nora Lila'.split(
    ' ',
  )
const surnames =
  'Mitchell Hayes Carter Sullivan Patel Cooper Reid Taylor Chen Torres Bennett Anderson Rivera Kelly Nguyen McKenzie Reynolds Walsh Wright Kim Fisher Taylor Miller Collins Nelson Reed Evans Johnson Murphy Baker Robinson Jackson Perry Sanders Hudson Hughes Singh Garcia Hill Price Allen Wright Foster Powell Matthews Walker O’Brien Collins Sharma Moore Gray Scott White Wilson Morgan Ross Clarke Kelly Jones Davis Scott Park Wang Rivera'.split(
    ' ',
  )
export const emailFor = (n: string) =>
  n
    .toLowerCase()
    .replaceAll(' ', '.')
    .replace(/[^a-z.]/g, '') + '@example.com'
export const newMember = (p: Prospect): Member => ({
  id: p.id,
  name: p.name,
  program: p.program,
  email: p.email,
  years: 1,
  status: 'Active',
  paid: false,
  games: 0,
  attendance: 0,
  prior: 0,
  volunteer: 0,
  available: 'Undecided',
  emergency: false,
  squad: 'Reserves',
  position: 'Midfield',
  match: 'Pending',
  registered: false,
  travel: false,
  room: false,
  notes: [],
})
export const overdue = (p: Prospect, today: string) =>
  p.stage < 5 && daysBetween(p.contact || p.enquiry, today) >= 2
export const watch = (m: Member) => m.prior - m.attendance >= 20 && m.status === 'Active'
export const active = (s: Season) => s.members.filter((m) => m.status === 'Active')
export const retention = (s: Season) =>
  pct(active(s).filter((m) => m.years > 1).length, s.year === 2027 ? 100 : 92)
export const pipeline = (s: Season) => s.prospects.filter((p) => p.stage < 5)
export const sponsorRevenue = (s: Season) =>
  s.sponsors.filter((x) => x.stage === 'Active').reduce((v, x) => v + x.value, 0)
export const sales = (s: Season) => s.products.reduce((v, x) => v + x.price * x.sold, 0)
export const dues = (s: Season) => s.members.filter((m) => m.paid).length * 150
export const contribution = (s: Season) =>
  s.invoices.filter((i) => i.paid).reduce((a, b) => a + b.amount, 0)
export const attendanceAvg = (s: Season) => (s.year === 2027 ? 47 : 41)
export const openingBalance = 28000
export const revenueTotal = (s: Season) =>
  dues(s) + sponsorRevenue(s) + sales(s) + 8400 + contribution(s)
export const expensesByCategory = (s: Season) => [
  0,
  1400,
  2750,
  4450,
  22450,
  6600,
  s.year === 2027 ? 3500 : 5300,
]
export const cash = (s: Season) =>
  openingBalance + revenueTotal(s) - expensesByCategory(s).reduce((sum, v) => sum + v, 0)
export const prosStage = (p: Prospect, stage: number, date: string) =>
  stage === p.stage
    ? p
    : {
        ...p,
        stage,
        action: p.action === nextActions[p.stage] ? nextActions[stage] : p.action,
        history: [...p.history, { stage, date }],
      }
const names = [
  'Noah Sullivan',
  'Maya Foster',
  'Tyler Brooks',
  'Sienna Patel',
  'Jake Pearson',
  'Amelia Grant',
  'Dylan Mitchell',
  'Charlotte Bell',
  'Sam Carter',
  'Zoe Hughes',
  'Lucas Rivera',
  'Hannah Scott',
  'Ben Wright',
  'Grace James',
  'Charlie Cooper',
  'Avery Garcia',
  'Tom Hill',
  'Eva Roberts',
  'Jordan Miller',
  'Claire Lee',
  'Max Park',
  'Emily Dalton',
  'Connor King',
  'Isabel Martin',
  'Seb Lewis',
  'Chloe Nguyen',
  'Ryan Davis',
  'Alice Wilson',
  'Jack Parker',
  'Amy Lopez',
  'Ari Garcia',
  'Kate Hall',
  'Oscar Ward',
  'Olive Ross',
  'David Marsh',
  'Louise Baker',
  'Callum Ryan',
  'Ella Young',
]
export function seed(year: number): Season {
  const current = year === 2027,
    today = day(year),
    date = (n: number) => offset(today, n)
  const returning = current ? 84 : 74,
    registered = current ? 28 : 23
  const members: Member[] = Array.from({ length: returning + registered }, (_, i) => {
    const gender = i < 8 ? i % 2 : i >= returning ? (i - returning) % 2 : i < (current ? 54 : 48) ? 0 : 1
    const index =
      i >= returning
        ? (gender ? (current ? 34 : 30) : current ? 50 : 44) + Math.floor((i - returning) / 2)
        : gender
          ? i - (current ? 50 : 44)
          : i - 4
    const name =
      owners[i] ||
      (gender ? firstW[index] : firstM[index]) + ' ' + surnames[(i * 7 + 1) % surnames.length]
    const recent = [8, 11, 29, 71, 84].includes(i)
    const available = ['Yes', 'Yes', 'Undecided', 'Yes', 'No', 'Yes', 'Yes'][i % 7]
    return {
      ...newMember({ id: 'm' + i, name, email: emailFor(name), program: programs[gender] } as Prospect),
      years: i < returning ? 2 + (i % 11) : 1,
      paid: i % 10 !== 9 && i !== returning + 1,
      attendance: recent ? 42 + (i % 8) : 65 + ((i * 7) % 36),
      prior: 75 + ((i * 11) % 10),
      games: i >= returning && i < returning + 6 ? 0 : 1 + (i % 6),
      volunteer: (i * 7) % 22,
      available,
      emergency: i % 15 !== 13,
      squad: i % 3 === 2 ? 'Reserves' : 'Firsts',
      position: ['Forward', 'Midfield', 'Defence', 'Ruck', 'Midfield', 'Defence', 'Forward'][i % 7],
      match: ['Available', 'Available', 'Pending', 'Available', 'Unavailable'][i % 5],
      registered: available === 'Yes' && i % 5 !== 3,
      travel: available === 'Yes' && i % 3 !== 2,
      room: available === 'Yes' && i % 4 !== 2,
    }
  })
  const open = current ? 38 : 31
  const prospects = Array.from({ length: open + registered }, (_, i): Prospect => {
    const member = i >= open ? members[returning + i - open] : undefined
    const name = member?.name || names[i]
    const stage = member
      ? i < open + 6
        ? 5
        : 6
      : i < 10
        ? 0
        : i < (current ? 19 : 15)
          ? 1
          : i < (current ? 27 : 23)
            ? 2
            : i < (current ? 33 : 27)
              ? 3
              : 4
    const age = stage === 0 ? (i < 3 ? 3 : i % 2) : stage * 5 + 3 + (i % 12)
    const enquiry = date(-age)
    return {
      id: member?.id || 'p' + i,
      name,
      program: member?.program || programs[i % 2],
      source: sources[[0, 2, 1, 3, 4, 0, 5, 6, 2, 0, 1, 3, 2][i % 13]],
      owner: owners[[4, 1, 5, 0][i % 4]],
      email: emailFor(name),
      enquiry,
      contact: stage === 0 ? '' : date(-i % 2),
      stage,
      action: nextActions[stage],
      sport: [
        'College soccer',
        'Rugby union',
        'Basketball',
        'Track & field',
        'Aussie rules',
        'Lacrosse',
        'No prior experience',
        'Gaelic football',
      ][i % 8],
      notes: [
        'Recently moved to Denver and looking for a local team.',
        'Interested in weekday training and weekend matches.',
        'Would like to meet a teammate before the first session.',
        'Has friends at the club. Prefers email updates.',
        'Keen to learn the rules and help with social events.',
      ][i % 5],
      history: Array.from({ length: stage + 1 }, (_, j) => ({ stage: j, date: offset(enquiry, j * 5) })),
      web: [0, 1, 4, 5, 9, 10].includes(i % 13),
    }
  })
  const events: ClubEvent[] = [
    [1, 'Club training', 'Training', '18:00', 'City Park, Denver', 5, 0, 58],
    [3, 'Council meeting', 'Council', '19:00', 'Clubrooms', 3, 0, 8],
    [5, 'Denver vs. Austin Crows', 'Match day', '13:00', 'Veterans Park', 5, 850, 90],
    [8, 'Club training', 'Training', '18:00', 'City Park, Denver', 5, 0, 56],
    [11, 'Bulldogs summer social', 'Social', '18:30', 'Mile High Brewing', 7, 350, 65],
    [13, 'Try footy day', 'Recruitment', '10:00', 'Washington Park', 4, 220, 48],
    [19, 'Denver vs. Seattle Grizzlies', 'Match day', '14:00', 'Veterans Park', 5, 690, 78],
    [26, 'Annual golf day', 'Golf day', '08:30', 'City Park Golf Course', 7, 3200, 90],
    [41, 'Nationals trivia fundraiser', 'Fundraiser', '17:00', 'Clubrooms', 7, 400, 110],
    [
      daysBetween(today, nationals(year)),
      'USAFL National Championships',
      'Nationals',
      '09:00',
      current ? 'Lebanon, Ohio' : 'USAFL grounds',
      1,
      18000,
      72,
    ],
    [-2, 'Denver vs. Dallas Magpies', 'Match day', '14:00', 'Veterans Park', 5, 630, 73],
    [-6, 'Club training', 'Training', '18:00', 'City Park, Denver', 5, 0, 51],
    [-16, 'Family barbecue', 'Fundraiser', '12:00', 'Washington Park', 7, 620, 87],
  ].map(([d, title, type, time, place, o, b, e], i) => ({
    id: 'e' + i,
    title: String(title),
    date: date(+d),
    time: String(time),
    place: String(place),
    type: String(type),
    organiser: owners[+o],
    budget: +b,
    estimate: +e,
    guests: members.slice(1, 1 + Math.floor(+e * 0.6)).map((m) => m.name),
    list: ['Confirm venue', 'Assign volunteers', 'Send attendee reminders'].map((name, j) => ({
      name,
      done: j === 0 || +d < 0,
    })),
  }))
  const tasks: Task[] = [
    'Approve Nationals travel budget',
    'Confirm golf day sponsors',
    'Follow up unpaid membership dues',
    'Submit regional squad list',
    'Book accommodation for Nationals',
    'Review new player welcome pack',
    'Publish summer training dates',
  ].map((title, i) => ({
    id: 't' + i,
    title,
    owner: owners[[2, 6, 2, 5, 1, 4, 7][i]],
    priority: ['High', 'High', 'Medium', 'Medium', 'Low', 'Medium', 'Low'][i],
    due: date([2, 4, 6, 8, 11, 14, -1][i]),
    status: [0, 1, 1, 0, 0, 0, 2][i],
  }))
  const sponsors: Sponsor[] = [
    'Summit Construction',
    'Mile High Brewing',
    'Front Range Physical Therapy',
    'Alpine Wealth Group',
    'High Plains Coffee',
    'Denver Cycle Co.',
    'Rocky Mountain Travel',
    'Cherry Creek Dental',
    'Union Station Fitness',
  ].map((name, i) => ({
    id: 's' + i,
    name,
    stage: i < (current ? 5 : 4) ? 'Active' : ['Enquiry', 'Proposal', 'Negotiation'][i % 3],
    owner: owners[[6, 1, 0][i % 3]],
    tier: ['Platinum', 'Gold', 'Silver', 'Silver', 'Bronze', 'Silver', 'Gold', 'Bronze', 'Silver'][i],
    value: [12500, 7500, 5000, 5000, 2500, 5000, 7500, 2500, 5000][i],
    renewal: date(48 + 32 * i),
    items: ['Add website logo', 'Publish sponsor spotlight', 'Display match day signage'].map(
      (name, j) => ({ name, done: j <= i % 3 }),
    ),
  }))
  const products = [
    ['Home guernsey', 75, 39, 24, 32],
    ['Club hoodie', 60, 32, 4, 24],
    ['Training tee', 30, 14, 18, 28],
    ['Bulldogs cap', 25, 11, 3, 24],
    ['Club scarf', 20, 8, 12, 11],
  ].map(([name, price, cost, stock, sold]) => ({
    name: String(name),
    price: +price,
    cost: +cost,
    stock: +stock,
    sold: +sold,
  }))
  return {
    year,
    members,
    prospects,
    events,
    tasks,
    sponsors,
    products,
    orders: members.slice(8, 15).map((x, i) => ({
      id: 'o' + i,
      name: x.name,
      index: i % 5,
      quantity: 1 + (i % 2),
      fulfilled: i > 3,
    })),
    invoices: ['Golf day tables', 'Community grant', 'Food truck share'].map((name, i) => ({
      id: 'i' + i,
      name,
      amount: [1250, 1800, 350][i],
      date: date([6, 11, -2][i]),
      paid: false,
    })),
    announcements: [
      {
        program: programs[0],
        message: 'Bring both guernseys on Saturday. Warm-up starts 45 minutes before the first bounce.',
        author: owners[5],
      },
      {
        program: programs[1],
        message:
          'Tuesday training will focus on moving the ball out of defence. Please confirm availability for Saturday.',
        author: owners[5],
      },
    ],
    selection: {},
    activity: [
      'Mia Clarke published the council agenda',
      'Jack Thompson updated Summit Construction',
      'Olivia Chen posted a coaching announcement',
      'Sophie Bennett confirmed the golf day venue',
    ],
    read: [],
    goals: [14, 6],
    registrations: 124,
  }
}
