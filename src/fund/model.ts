import { day, offset, owners, uid, type Member } from '../data'
export const templates = [
  'Gaming tournament',
  'Table-based tournament',
  'Sports tournament',
  'Group weekend away',
  'Social event',
  'Golf tournament',
  'Endurance fundraising challenge',
  'Custom event',
]
export const nationList =
  'Brazil|Argentina|Japan|Canada|Spain|Colombia|Morocco|Norway|Germany|Cameroon|Mexico|Serbia|Portugal|South Korea|Denmark|Nigeria|France|Ghana|Poland|Chile|Australia|Italy|Croatia|Egypt|Belgium|Senegal|Uruguay|Sweden|Netherlands|Costa Rica|Ecuador|Austria|England|Panama|Tunisia|Peru|USA|Ukraine|Mali|Switzerland|Ireland|Algeria|Paraguay|Qatar|New Zealand|Romania|Iran|Wales|Czechia|Jamaica|Turkey|Iceland|Scotland|Venezuela|China|India|South Africa|Finland|Greece|Hungary|Slovakia|Slovenia|Georgia|Bolivia|Israel|Uzbekistan|Indonesia|Iraq|Honduras|Saudi Arabia|Jordan|Ivory Coast|Guatemala|Northern Ireland|Philippines|Thailand|DR Congo|Luxembourg|Vietnam|Angola'.split(
    '|',
  )
export const themeOf = (type: number) => ['cup', 'poker', 'sport', 'alpine'][type] || 'sport'
export type Ticket = {
  id: string
  name: string
  price: number
  cap: number
  details: string
  early: number
  until: string
}
export type Guest = {
  id: string
  name: string
  email: string
  ticket: string
  paid: 'Paid' | 'Pending' | 'Complimentary' | 'Refunded' | 'Waitlist' | 'Cancelled'
  amount: number
  checked: boolean
  team: string
  ability: string
  diet: string
  size: string
  contact: string
  room: string
  ride: string
  table: number
  seat: number
  out: number
}
export type Sponsor = { name: string; placement: string; amount: number }
export type Shift = { name: string; job: string; hours: number }
export type Task = { name: string; done: boolean }
export type Level = { minutes: number; small: number; big: number; rest: boolean }
export type TimeState = { level: number; left: number; started: number }
export type Score = { home: number; away: number; a: string; b: string; live: boolean }
export type Costs = {
  fixed: number
  lodging: number
  food: number
  merch: number
  transport: number
  other: number
  contingency: number
  sponsors: number
  donations: number
  sales: number
}
export type Ride = {
  id: string
  driver: string
  from: string
  departure: string
  arrival: string
  seats: number
}
export type Fund = {
  id: string
  type: number
  title: string
  date: string
  end: string
  time: string
  place: string
  description: string
  goal: number
  published: boolean
  planned: number
  capacity: number
  tickets: Ticket[]
  code: string
  discount: number
  guests: Guest[]
  checklist: Task[]
  risks: Task[]
  approval: string
  shifts: Shift[]
  sponsors: Sponsor[]
  plan: Costs
  actual: Costs
  timeline: { day: number; time: string; name: string }[]
  review: Record<string, string>
  marketing: string
  draw: string[]
  scores: Record<string, Score>
  schedule: Record<string, { time: string; station: number }>
  levels: Level[]
  clock: TimeState
  accommodation: string
  rooms: { id: string; cabin: string; name: string; beds: number }[]
  rides: Ride[]
}
export const activeGuests = (e: Fund) => e.guests.filter(admitted)
export const admitted = (g: Guest) => !['Waitlist', 'Cancelled', 'Refunded'].includes(g.paid)
export const competitors = (e: Fund) => activeGuests(e).filter((g) => g.ticket === e.tickets[0].id)
export const hours = (e: Fund) => e.shifts.reduce((a, b) => a + b.hours, 0)
export const sponsorTotal = (e: Fund) => e.sponsors.reduce((a, b) => a + b.amount, 0)
export const isFull = (e: Fund, t: Ticket) =>
  activeGuests(e).length >= e.capacity ||
  activeGuests(e).filter((g) => g.ticket === t.id).length >= t.cap
export const approved = (e: Fund) => e.type !== 1 || (!!e.approval && e.risks.every((x) => x.done))
export const isOpen = (e: Fund, today: string) => e.published && approved(e) && e.end >= today
export const resetClock = (levels: Level[]) => ({ level: 0, left: levels[0].minutes * 60, started: 0 })
export function newTicket(
  name = 'General admission',
  price = 25,
  cap = 80,
  details = 'Entry to the event',
  id = uid(),
): Ticket {
  return { id, name, price, cap, details, early: price, until: '' }
}
export const emptyGuest = (): Guest => ({
  id: uid(),
  name: '',
  email: '',
  ticket: '',
  paid: 'Pending',
  amount: 0,
  checked: false,
  team: '',
  ability: '',
  diet: '',
  size: '',
  contact: '',
  room: '',
  ride: '',
  table: 0,
  seat: 0,
  out: 0,
})
const tasks = (names: string[], done = 0) => names.map((name, i) => ({ name, done: i < done }))
const emptyCost: Costs = {
  fixed: 0,
  lodging: 0,
  food: 0,
  merch: 0,
  transport: 0,
  other: 0,
  contingency: 0,
  sponsors: 0,
  donations: 0,
  sales: 0,
}
export const newEvent = (type: number, year: number): Fund => {
  const date = offset(day(year), 45),
    cup = type === 0,
    poker = type === 1,
    ski = type === 3
  const levels: Level[] = [
    [25, 50],
    [50, 100],
    [100, 200],
    [0, 0],
    [200, 400],
    [300, 600],
    [500, 1000],
    [0, 0],
    [800, 1600],
    [1000, 2000],
    [1500, 3000],
    [2000, 4000],
  ].map(([small, big]) => ({ minutes: small ? 20 : 10, small, big, rest: small === 0 }))
  const capacity = cup ? 144 : poker ? 60 : ski ? 40 : 80
  const tickets = cup
    ? [
        newTicket(
          'Competitor',
          40,
          64,
          'Group play, knockout qualification and sponsored prizes',
          'player',
        ),
        newTicket('Spectator', 10, 80, 'Big-screen viewing at the venue', 'watch'),
      ]
    : poker
      ? [
          newTicket(
            'Social admission',
            50,
            60,
            'Food and drinks available. Tournament participation is complimentary.',
            'social',
          ),
        ]
      : ski
        ? [
            newTicket(
              'Full Alpine Weekend',
              450,
              32,
              'Two shared nights, group dinner, après-ski, merchandise and a fundraising contribution.',
              'full',
            ),
            newTicket(
              'Après Only',
              85,
              16,
              'Saturday social, group dinner and a fundraising contribution.',
              'apres',
            ),
            newTicket(
              'Independent Accommodation',
              150,
              16,
              'Group activities, Saturday dinner, après-ski and merchandise. Arrange your own stay.',
              'independent',
            ),
          ]
        : [newTicket()]
  const checklist = [
    [
      'Set up eight gaming stations',
      'Check controllers and spare cables',
      'Test displays, audio and venue network',
      'Collect donated prizes',
    ],
    [
      'Lay out six tables of ten',
      'Assign dealers and check cards',
      'Test the tournament clock',
      'Verify donated prize inventory',
    ],
    ['Confirm fixtures and pitches', 'Allocate referees'],
    [
      'Confirm cabin keys',
      'Share room and ride lists',
      'Confirm dietary requirements',
      'Collect Alpine Club merchandise',
    ],
    ['Confirm entertainment'],
    ['Reserve tee times', 'Assign foursomes'],
    ['Mark route and checkpoints', 'Assign support crews'],
    [],
  ][type]
  return {
    id: uid(),
    type,
    date,
    end: ski ? offset(date, 2) : date,
    time: '17:00',
    place: '',
    title: '',
    description: '',
    goal: 5000,
    published: false,
    capacity,
    planned: Math.round(capacity * 0.8),
    tickets,
    guests: [],
    code: 'DOGS10',
    discount: 10,
    checklist: tasks(['Confirm venue', ...checklist, 'Brief volunteers', 'Reconcile receipts']),
    risks: tasks(
      poker
        ? [
            'Record external review of the format under applicable Colorado rules',
            'Confirm admission is for the social event and participation is complimentary',
            'Confirm no wagering, chip sales or monetary payouts',
            'Document approval of donated non-cash prizes',
            'Confirm venue approval and responsible organiser',
          ]
        : [
            'Confirm venue and insurance requirements',
            'Assign an incident contact',
            'Review participant privacy and accessibility',
          ],
    ),
    approval: '',
    shifts: [],
    sponsors: [],
    plan: { ...emptyCost, fixed: 500, food: 10, contingency: 5 },
    actual: { ...emptyCost },
    timeline: ski
      ? [
          { day: 0, time: '16:00', name: 'Friday arrivals and cabin keys' },
          { day: 0, time: '19:00', name: 'Welcome at the lodge' },
          { day: 1, time: '08:30', name: 'Saturday ski and snowboard groups' },
          { day: 1, time: '10:00', name: 'Optional village walk and hot chocolate' },
          { day: 1, time: '16:00', name: 'Alpine Club après-ski party' },
          { day: 1, time: '18:30', name: 'Group dinner' },
          { day: 2, time: '08:30', name: 'Sunday skiing or a morning in the village' },
          { day: 2, time: '15:00', name: 'Load cars and depart for Denver' },
        ]
      : [
          { day: 0, time: '16:00', name: 'Venue setup' },
          { day: 0, time: '17:00', name: 'Doors and check-in' },
          { day: 0, time: '21:00', name: 'Closing thanks and pack-down' },
        ],
    marketing: '',
    review: {},
    scores: {},
    draw: [],
    schedule: {},
    levels,
    clock: resetClock(levels),
    accommodation: ski ? 'Shared cabins · two nights' : '',
    rooms: ski
      ? Array.from({ length: 8 }, (_, i) => ({
          id: 'r' + i,
          cabin: ['Aspen', 'Spruce', 'Pine', 'Juniper'][Math.floor(i / 2)],
          name: i % 2 ? 'Bunk room' : 'Loft',
          beds: 4,
        }))
      : [],
    rides: [],
  }
}
export function duplicate(source: Fund, year: number): Fund {
  const base = newEvent(source.type, year)
  const copy = structuredClone(source)
  const shift = Math.max(0, Math.round((Date.parse(source.end) - Date.parse(source.date)) / 86400000))
  return {
    ...base,
    title: source.title + ' · Copy',
    end: offset(base.date, shift),
    description: source.description,
    place: source.place,
    time: source.time,
    goal: source.goal,
    capacity: source.capacity,
    planned: source.planned,
    tickets: copy.tickets.map((t) => ({
      ...t,
      until: t.until
        ? offset(base.date, Math.round((Date.parse(t.until) - Date.parse(source.date)) / 86400000))
        : '',
    })),
    code: source.code,
    discount: source.discount,
    plan: copy.plan,
    shifts: copy.shifts.map((x) => ({ ...x, name: 'Unassigned' })),
    checklist: tasks(copy.checklist.map((x) => x.name)),
    risks: tasks(copy.risks.map((x) => x.name)),
    timeline: copy.timeline,
    levels: copy.levels,
    clock: resetClock(copy.levels),
    rooms: copy.rooms,
    accommodation: copy.accommodation,
    marketing: copy.marketing,
  }
}
export function seedFunds(year: number, members: Member[]) {
  const defs: [string, number, string, string, string, string, string, number, number][] = [
    [
      'fifa',
      0,
      'Bulldogs FIFA World Cup',
      '08-14',
      '12:00',
      'Mile High Social · Denver',
      'Represent a nation in our EA Sports FC showdown. Sixteen groups of four, eight gaming stations and two qualifiers from every group. Cheer on the knockout rounds over food and drinks from our venue partner.',
      6000,
      92,
    ],
    [
      'poker',
      1,
      'Bulldogs Poker Championship',
      '09-18',
      '18:00',
      'The Union Room · Denver',
      'Join us for a Texas Hold’em social night with six tables of ten, food and drinks. Admission covers the social event. Participation is complimentary. Donated non-cash prizes are subject to approval.',
      5500,
      54,
    ],
    [
      'alpine',
      3,
      'Bulldogs Alpine Weekend',
      '12-10',
      '16:00',
      'Winter Park Resort · Colorado',
      'Spend Friday to Sunday in the Rockies with the Bulldogs. Two days on the mountain, a Saturday après-ski party and dinner, plus village activities for non-skiers. Take home Alpine Club merchandise with eligible packages.',
      7000,
      32,
    ],
    [
      'kickoff',
      4,
      'Season launch dinner',
      '02-20',
      '18:00',
      'Union Station · Denver',
      'An evening with our players, alumni and new members.',
      4200,
      70,
    ],
    [
      'run',
      6,
      'Run for the Dogs',
      '04-10',
      '09:00',
      'City Park · Denver',
      'A community fun run supporting the junior program.',
      6000,
      76,
    ],
    [
      'gala',
      4,
      'Red, White & Blue Gala',
      '06-12',
      '18:00',
      'The Foundry · Denver',
      'An evening of club stories, dinner and live music.',
      7500,
      80,
    ],
  ]
  return defs.map(([id, type, title, md, time, place, description, goal, count], j) => {
    const e = newEvent(type, year),
      past = j >= 3
    const date = offset(year + '-' + md, year === 2026 ? 1 : 0)
    Object.assign(e, {
      id,
      title,
      time,
      place,
      description,
      goal,
      date,
      end: type === 3 ? offset(date, 2) : date,
      published: type !== 1,
      planned: [124, 60, 36, 70, 76, 80][j],
    })
    e.checklist.forEach((x, i) => (x.done = past || i < 2))
    e.risks.forEach((x, i) => (x.done = past || (type !== 1 && i === 0)))
    if (type === 3) {
      e.tickets[0].early = 410
      e.tickets[0].until = year + '-09-30'
      e.rides = [
        {
          id: 'car1',
          driver: 'Dylan Braun',
          from: 'Union Station',
          departure: '14:00',
          arrival: '16:00',
          seats: 4,
        },
        {
          id: 'car2',
          driver: 'Sophie Bennett',
          from: 'Capitol Hill',
          departure: '15:30',
          arrival: '17:30',
          seats: 3,
        },
      ]
    }
    if (type === 0)
      e.timeline = [
        { day: 0, time: '11:00', name: 'Gaming station tests' },
        { day: 0, time: '12:00', name: 'Check-in and draw' },
        { day: 0, time: '12:30', name: 'Group fixtures' },
        { day: 0, time: '16:30', name: 'Knockout rounds' },
        { day: 0, time: '19:00', name: 'Grand final' },
      ]
    if (past) e.tickets[0].price = [0, 0, 0, 65, 40, 95][j]
    const jobs =
      type === 1
        ? ['Host', ...Array.from({ length: 6 }, (_, i) => 'Dealer · Table ' + (i + 1))]
        : type === 3
          ? ['Trip lead', 'Cabin host', 'Carpool lead', 'Dinner host']
          : ['Event lead', 'Check-in', 'Venue liaison', type === 0 ? 'Gaming stations' : 'Equipment']
    e.shifts = jobs.map((job, i) => ({
      name: owners[(i + 7) % 8],
      job,
      hours: type === 3 ? 10 : 4 + (i % 3),
    }))
    e.sponsors = [
      {
        name: [
          'Pixel Forge',
          'Oak & Co.',
          'Summit Outfitters',
          'High Plains Coffee',
          'Front Range PT',
          'Mile High Brewing',
        ][j],
        placement:
          type === 1
            ? 'Corporate tables 1–3'
            : type === 0
              ? 'Prizes & final display'
              : 'Presenting partner',
        amount: [2200, 2000, 2500, 1500, 2500, 2200][j],
      },
      {
        name: type === 3 ? 'Alpine Transit' : type === 1 ? 'Evergreen Studio' : 'Mile High Social',
        placement:
          type === 0 ? 'Food & beverage' : type === 1 ? 'Corporate tables 4–6' : 'Supporting partner',
        amount: [1200, 1800, 1500, 850, 950, 1500][j],
      },
    ]
    e.plan = {
      fixed: [820, 650, 500, 1400, 800, 2100][j],
      lodging: type === 3 ? 6400 : 0,
      food: [4, 12, 62, 18, 5, 30][j],
      merch: type === 3 ? 25 : 0,
      transport: type === 3 ? 200 : 0,
      other: 2,
      contingency: 5,
      sponsors: sponsorTotal(e),
      donations: [600, 500, 800, 900, 1800, 1600][j],
      sales: [450, 0, 500, 400, 850, 1200][j],
    }
    e.actual = {
      ...emptyCost,
      fixed: past ? e.plan.fixed : 300,
      lodging: type === 3 ? 2100 : 0,
      donations: past ? e.plan.donations : 150,
      sales: past ? e.plan.sales : 0,
      food: past ? e.plan.food * count : 0,
      other: past ? 250 : 0,
    }
    e.guests = Array.from({ length: count }, (_, i) => {
      const m = members[(i + j * 3) % members.length],
        ticket = e.tickets[type === 0 && i >= 64 ? 1 : type === 3 ? (i < 24 ? 0 : i < 28 ? 1 : 2) : 0]
      return {
        ...emptyGuest(),
        id: id + '-' + i,
        name: m.name,
        email: m.email,
        ticket: ticket.id,
        amount: ticket.price,
        paid: type === 1 || (!past && i % 9 === 7) ? 'Pending' : 'Paid',
        checked: past ? i % 20 !== 0 : j === 0 && i < 54,
        team: type === 0 && i < 64 ? nationList[i] : '',
        ability: ['Ski · Intermediate', 'Snowboard · Advanced', 'Ski · Beginner', 'Non-skier'][i % 4],
        diet: i % 8 === 1 ? 'Vegetarian' : 'None',
        size: ['M', 'L', 'S', 'XL'][i % 4],
        contact: 'Alex Carter · 303-555-01' + String(i).padStart(2, '0'),
        room: type === 3 && i < 18 ? 'r' + Math.floor(i / 4) : '',
        ride: i < 2 ? 'car1' : i === 2 ? 'car2' : i < 7 ? 'request' : '',
        table: (i % 6) + 1,
        seat: Math.floor(i / 6) + 1,
      }
    })
    if (type === 0) {
      e.draw = e.guests.slice(0, 64).map((g) => g.id)
      for (let i = 0; i < 95; i++)
        e.scores['g' + i] = {
          home: (i * 3 + 2) % 5,
          away: (i * 7 + 3) % 4,
          a: '',
          b: '',
          live: i === 83 || i === 89,
        }
    }
    if (past)
      e.review = {
        attendance: String(e.guests.filter((g) => g.checked).length),
        satisfaction: '4.6',
        challenges: 'A queue formed at the entrance.',
        lessons: 'A second check-in desk made arrivals quicker.',
        recommendations: 'Open the volunteer roster four weeks early.',
      }
    return e
  })
}
