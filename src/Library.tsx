import { useState } from 'react'
import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  FlaskConical,
  Moon,
  Send,
  Sparkles,
  Sun,
  ShieldCheck,
  RotateCcw,
} from 'lucide-react'
import { pages, useClub } from './club'
import { roles, when } from './data'
import {
  Empty,
  Filter,
  Finder,
  Heading,
  LinkButton,
  Modal,
  Panel,
  Person,
  Progress,
  Summary,
  Table,
  Tabs,
  Tag,
} from './ui'
import { Plot, months } from './charts'
const handbook = [
  {
    title: 'Organise a match day',
    group: 'Football',
    terms: 'match game day fixture host venue ground opponent umpire score',
    steps: [
      'Confirm the oval booking and start time with the visiting club. Assign a match manager, timekeeper and scoreboard volunteer.',
      'Open the fixture in Calendar & Events. Record the budget, publish arrival times and confirm each volunteer on the checklist.',
      'Coaches confirm the team sheet before warm-up. After the game, record scores, return equipment and submit receipts to the treasurer.',
    ],
  },
  {
    title: 'Onboard a new player',
    group: 'Recruitment',
    terms:
      'onboard onboarding welcome join prospective player players member recruit recruitment trial training beginners enquiry new mentor',
    steps: [
      'Create a prospect, assign a recruitment owner and make personal contact within 48 hours. Ask about sporting experience and what they hope to get out of footy.',
      'Invite them to the next session at City Park. Introduce a teammate who can meet them at the gate and walk them through training.',
      'Follow up the next day. Share registration details when they are ready, then move them to Registered member to create a club profile.',
    ],
  },
  {
    title: 'Run a fundraising event',
    group: 'Events',
    terms: 'fundraising fundraiser funds golf event charity donations raise raffle social',
    steps: [
      'Agree on a fundraising target and spending limit with the treasurer. Name one event lead and reserve a venue.',
      'Create a fundraiser in the calendar with a realistic headcount, budget and volunteer checklist. Ask sponsors about in-kind contributions.',
      'Record income and costs, thank partners personally and report net proceeds at the next meeting.',
    ],
  },
  {
    title: 'Manage a sponsorship',
    group: 'Commercial',
    terms:
      'sponsor sponsors renewal sponsorship business partnership deal commercial deliverable benefits',
    steps: [
      'Check the business directory for a warm introduction. Create an enquiry in Sponsorship and assign a relationship owner.',
      'Record the proposed tier, value, deliverables and renewal date. Obtain council sign-off and keep a signed agreement with the treasurer.',
      'Move the agreement to Active when confirmed. Track each commitment in Activations and schedule a review 60 days before renewal.',
    ],
  },
  {
    title: 'Council handover',
    group: 'Governance',
    terms: 'council handover committee transition chair board handoff portfolio meeting minutes',
    steps: [
      'Schedule a handover with the incoming portfolio holder. Review current responsibilities, recurring dates and open decisions together.',
      'Reassign outstanding council tasks. Transfer documents through the club’s shared workspace and update authorised access.',
      'The secretary records the change in the minutes and arranges a 30-day check-in.',
    ],
  },
  {
    title: 'USAFL registration requirements',
    group: 'Membership',
    terms:
      'usafl register registration requirements waiver eligibility dues fees payment membership pay league',
    steps: [
      'For this demo, confirm the player’s details and emergency contact in Membership. The club’s annual dues are $150 and are tracked separately from league registration.',
      'Direct the player to complete current league registration and any required acknowledgements. The football lead checks confirmation against the roster.',
      'Record confirmed registration in Nationals readiness. Consult the league directly for current eligibility and deadlines before competition.',
    ],
  },
  {
    title: 'Nationals logistics',
    group: 'Football',
    terms:
      'nationals travel accommodation hotel rooms booking flights tournament trip preparation transport championship',
    steps: [
      'Open Football Operations → Nationals readiness. Confirm availability, positions and squad depth for both programs.',
      'Check registrations, group flight plans and room requirements. Refer to the $18,000 travel budget and get council approval before deposits.',
      'Assign a travel lead to share the itinerary. Reconcile supplier receipts and unused bookings after the tournament.',
    ],
  },
  {
    title: 'Club policies and procedures',
    group: 'Governance',
    terms:
      'policies policy code conduct reimbursement expense complaints concern report receipts behaviour financial treasurer',
    steps: [
      'Treat teammates, volunteers and opposition with respect. Raise concerns privately with the secretary or president.',
      'Keep personal contact information restricted to authorised club officials. Ask for consent before sharing member photos.',
      'For reimbursements, keep a receipt and obtain approval from an officer other than the claimant. Check the financial delegations document for unbudgeted purchases.',
    ],
  },
]
function ask(input: string, previous?: number) {
  const words = input.toLowerCase().match(/[a-z0-9]+/g) || []
  const scores = handbook.map((a) =>
    words.reduce((v, w) => v + (a.terms.split(' ').includes(w) ? (w.length > 5 ? 3 : 1) : 0), 0),
  )
  const best = Math.max(...scores)
  if (!best) return previous ?? -1
  return scores.indexOf(best)
}
function Knowledge() {
  const { show } = useClub()
  const [query, search] = useState(''),
    [category, filter] = useState('All topics'),
    [question, type] = useState('')
  const [chat, append] = useState<{ text: string; index: number; step: number }[]>([])
  function submit(text: string) {
    if (!text.trim()) return
    const last = chat.at(-1),
      index = ask(text, /next|then|more|else|after|that/i.test(text) ? last?.index : undefined)
    const step = last?.index === index ? (last.step === 0 ? 2 : 0) : 0
    append([...chat, { text, index, step }])
    type('')
  }
  const entries = handbook
    .map((a, i) => ({ ...a, i }))
    .filter(
      (a) =>
        (category === 'All topics' || a.group === category) &&
        [a.title, a.terms, ...a.steps].join(' ').toLowerCase().includes(query.toLowerCase().trim()),
    )
  return (
    <div className="page">
      <Heading title="Knowledge Base" description="Your club handbook for the work behind the game." />
      <div className="dash-grid items-start">
        <div className="stack">
          <div className="actions">
            <Finder placeholder="Search the handbook" value={query} set={search} />
            <Filter
              label="Topic"
              options={['All topics', ...new Set(handbook.map((a) => a.group))]}
              value={category}
              set={filter}
            />
          </div>
          <Panel title="Club handbook">
            <div className="rows">
              {entries.map((a) => (
                <button key={a.title} className="row" onClick={() => show('article', a.i)}>
                  <span className="tile blue">
                    <BookOpen />
                  </span>
                  <span>
                    <b>{a.title}</b>
                    <small>{a.group}</small>
                  </span>
                  <ChevronRight className="ml-auto" />
                </button>
              ))}
              {!entries.length && <Empty>No matching articles</Empty>}
            </div>
          </Panel>
        </div>
        <Panel
          className="assistant-panel"
          title={
            <>
              <Sparkles className="accent" />
              Ask Bulldogs OS
            </>
          }
          actions={<Tag tone="blue">Demo</Tag>}
        >
          <div className="stack">
            <p>
              Ask a question about club operations. This local demo uses the handbook to find answers.
            </p>
            {!chat.length &&
              [
                'How do I welcome a new player?',
                'What do we need for Nationals?',
                'How do I run a fundraiser?',
              ].map((q) => (
                <button key={q} className="btn suggestion" onClick={() => submit(q)}>
                  {q}
                  <ArrowRight />
                </button>
              ))}
            {chat.map(({ text, index, step }, i) => (
              <div key={i} className="stack">
                <div className="bubble">{text}</div>
                {index >= 0 ? (
                  <>
                    <div>
                      {handbook[index].steps[step]} {step === 0 && handbook[index].steps[1]}
                    </div>
                    <button className="link" onClick={() => show('article', index)}>
                      <BookOpen />
                      {handbook[index].title}
                    </button>
                  </>
                ) : (
                  <p>
                    I couldn’t find that in the handbook. Try a question about recruitment, travel or
                    governance.
                  </p>
                )}
              </div>
            ))}
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                submit(question)
              }}
            >
              <label className="finder grow">
                <input
                  aria-label="Ask Bulldogs OS"
                  placeholder="Ask a question…"
                  value={question}
                  onChange={(e) => type(e.target.value)}
                />
              </label>
              <button className="btn primary" aria-label="Ask" disabled={!question.trim()}>
                <Send />
              </button>
            </form>
            {chat.length > 0 && (
              <button className="link" onClick={() => append([])}>
                Clear conversation
              </button>
            )}
          </div>
        </Panel>
      </div>
    </div>
  )
}
const honours = [
  ['2026', 'Nick Kennedy', 'Ella Holden', 'Owen West', 'Alana Collins', 'Ivy Brooks'],
  ['2025', 'Owen West', 'Zara Hayes', 'Owen West', 'Alana Collins', 'Aiden Morris'],
  ['2024', 'Patrick Lawson', 'Ivy Brooks', 'Rory Barnes', 'Tara Andrews', 'Sam Hunt'],
  ['2023', 'Aiden Morris', 'Tara Andrews', 'Rory Barnes', 'Tara Andrews', 'Zara Hayes'],
  ['2022', 'Rory Barnes', 'Jess West', 'Aiden Morris', 'Brendan Rhodes', 'Evan King'],
]
const photographs = [
  ['game', 'The Denver squad', 'A season together on the oval'],
  ['club', 'Pride in Denver', 'Representing the Bulldogs in the community'],
  ['team', 'On the grass', 'The Sherrin at training'],
  ['history', 'The final siren', 'A snapshot from match day'],
]
function Archive() {
  const { s, show } = useClub()
  const [tab, set] = useState(0),
    [q, search] = useState('')
  const rows = honours.filter((r) => +r[0] < s.year)
  const alumni = Array.from(new Set(rows.flatMap((r) => r.slice(1)))).filter((n) =>
    n.toLowerCase().includes(q.toLowerCase()),
  )
  return (
    <div className="page">
      <div className="museum">
        <div className="eyebrow">Denver Bulldogs · Colorado</div>
        <h1>Club Archive</h1>
        <p>From the first bounce to the national stage.</p>
      </div>
      <Tabs
        options={['Club history', 'Honour rolls', 'Records & results', 'Photographs', 'Alumni']}
        value={tab}
        set={set}
      />
      {tab === 0 && (
        <div className="dash-grid">
          <article className="editorial">
            <div className="eyebrow accent">Premiership history</div>
            <h2>A home for footy in the Rockies</h2>
            <p>
              In the late 1990s, a group of footballers in Denver started building a club around an oval
              ball. A few seasons later, the Bulldogs were competing for national titles.
            </p>
            {['2000 · The breakthrough', '2005 · A growing dynasty', '2010–2015 · Six in a row'].map(
              (n, i) => (
                <div key={n}>
                  <h3>{n}</h3>
                  <p>
                    {
                      [
                        'The men’s first national premiership marked a turning point for the young club.',
                        'Successive generations of players took Denver to the top of the men’s competition.',
                        'The women’s program won six consecutive national titles, a defining chapter in Bulldogs history.',
                      ][i]
                    }
                  </p>
                </div>
              ),
            )}
            <a
              className="link"
              href="https://aussierulesusa.com/clubs/denver-bulldogs-9325/"
              target="_blank"
              rel="noreferrer"
            >
              View national titles at USAFL <ArrowRight />
            </a>
          </article>
          <button className="photo" onClick={() => show('photo', 1)}>
            <img src="/images/club.jpg" alt="Bulldogs at Denver Pride" />
            <b>Beyond the oval</b>
            <small>The Bulldogs in the Denver community</small>
          </button>
        </div>
      )}
      {tab === 1 && (
        <Panel title="Annual honour roll">
          <Table
            heads={['Season', 'Men’s B&F', 'Women’s B&F', 'President', 'Head coach', 'Life member']}
            rows={rows}
          />
        </Panel>
      )}
      {tab === 2 && (
        <>
          <Summary
            values={[
              ['Most appearances', '214', 'Rory Barnes'],
              ['Goals in a season', '68', 'Owen West'],
              ['Consecutive titles', '6', 'Women’s firsts'],
            ]}
          />
          <Panel title="Season results">
            <Table
              heads={[
                'Season',
                'Men’s record',
                'Women’s record',
                'Men’s Nationals',
                'Women’s Nationals',
              ]}
              rows={rows.map(([year], i) => [
                year,
                ['8–3', '7–4', '9–2', '8–2', '7–3'][i],
                ['9–2', '9–1', '8–4', '7–4', '8–3'][i],
                i === 2 ? 'Finalist' : 'Semi-final',
                year === '2025' ? 'Finalist' : 'Semi-final',
              ])}
            />
          </Panel>
        </>
      )}
      {tab === 3 && (
        <div className="two">
          {photographs.map(([src, title, desc], i) => (
            <button key={title} className="photo" onClick={() => show('photo', i)}>
              <img src={'/images/' + src + '.jpg'} alt={title} />
              <b>{title}</b>
              <small>{desc}</small>
            </button>
          ))}
        </div>
      )}
      {tab === 4 && (
        <>
          <Finder placeholder="Search alumni" value={q} set={search} />
          <Panel title="Alumni directory">
            <Table
              heads={['Name', 'Recognition', 'Last recognised', 'Contact']}
              rows={alumni.map((name) => {
                const row = rows.find((r) => r.includes(name))!
                return [
                  <Person name={name} />,
                  [
                    '',
                    'Men’s best & fairest',
                    'Women’s best & fairest',
                    'President',
                    'Coach',
                    'Life member',
                  ][row.indexOf(name)],
                  row[0],
                  name.toLowerCase().replace(' ', '.') + '@example.com',
                ]
              })}
            />
          </Panel>
        </>
      )}
      <small>
        Demo collection · Individual honours, results and profiles are fictional. Club photographs
        courtesy of the Denver Bulldogs.
      </small>
    </div>
  )
}
function Website() {
  const { s, go, show } = useClub()
  const [tab, set] = useState(0),
    [range, pick] = useState('This season')
  const all = range === 'This season',
    list = s.prospects.filter((p) => p.web && (all || p.enquiry.slice(5, 7) === '07'))
  const visitors =
    s.year === 2027
      ? [800, 1160, 1520, 1430, 2410, 2690, 2230]
      : [650, 1000, 1350, 1060, 2060, 2130, 1860]
  const v = all ? visitors.reduce((a, b) => a + b, 0) : visitors[6]
  const scale = (n: number) => (all ? n : Math.round(n * 0.18))
  return (
    <div className="page">
      <Heading
        title="Website Analytics"
        description="From the first visit to an active Bulldogs player."
      >
        <a className="btn" href="#site">
          View website
        </a>
        <Filter label="Reporting period" options={['This season', 'July']} value={range} set={pick} />
      </Heading>
      <Summary
        values={[
          ['Website visitors', v.toLocaleString(), 'Unique visitors', () => set(0)],
          [
            'Recruitment enquiries',
            list.length,
            ((list.length / v) * 100).toFixed(2) + '% conversion',
            () => set(1),
          ],
          [
            'Sponsorship enquiries',
            scale(11) + s.sponsors.filter((x) => x.enquiry).length,
            'Via contact form',
            () => set(2),
          ],
          ['Event registrations', scale(s.registrations), 'From website forms', () => set(2)],
        ]}
      />
      <Tabs options={['Traffic', 'Recruitment journey', 'Pages & campaigns']} value={tab} set={set} />
      {tab === 0 && (
        <div className="two">
          <Panel title="Website visitors">
            <Plot
              names={['Visitors']}
              data={
                all
                  ? months.map((label, i) => ({ label, value: visitors[i] }))
                  : ['Jul 1–3', '4–6', '7–9', '10–12'].map((label, i) => ({
                      label,
                      value: Math.round(v * [0.22, 0.23, 0.3, 0.25][i]),
                    }))
              }
            />
          </Panel>
          <Panel title="Traffic sources">
            <div className="stack">
              {['Organic search', 'Social media', 'Direct', 'Referrals', 'QR codes'].map((n, i) => {
                const val = [39, 28, 17, 11, 5][i]
                return (
                  <div key={n}>
                    <div className="split mb-2">
                      <b>{n}</b>
                      {val}%
                    </div>
                    <Progress value={val} />
                  </div>
                )
              })}
            </div>
          </Panel>
        </div>
      )}
      {tab === 1 && (
        <>
          <Panel
            title="Visitor to footballer"
            actions={<LinkButton onClick={() => go(1, 'website')}>Website prospects</LinkButton>}
          >
            <Table
              heads={['Milestone', 'People', 'From previous stage']}
              rows={[
                'Website visitors',
                'Submitted enquiry',
                'First training',
                'Registered member',
                'Active player',
              ].map((n, i) => {
                const counts = [
                  v,
                  list.length,
                  ...[3, 5, 6].map((k) => list.filter((p) => p.stage >= k).length),
                ]
                return [
                  n,
                  counts[i],
                  i ? (counts[i - 1] ? ((100 * counts[i]) / counts[i - 1]).toFixed(2) + '%' : '—') : '—',
                ]
              })}
            />
          </Panel>
          <Panel title="Website enquiries">
            <div className="rows">
              {list.map((p) => (
                <button key={p.id} className="row" onClick={() => show('prospect', p.id)}>
                  <Person name={p.name} program={p.program} info={p.source} />
                  <small className="ml-auto">{when(p.enquiry)}</small>
                  <ChevronRight />
                </button>
              ))}
            </div>
          </Panel>
        </>
      )}
      {tab === 2 && (
        <div className="two">
          <Panel title="Most popular pages">
            <Table
              heads={['Page', 'Views']}
              rows={['Home', 'New players', 'Training', 'Club events', 'Sponsors'].map((p, i) => [
                p,
                scale([7120, 4630, 3870, 2940, 889][i]),
              ])}
            />
          </Panel>
          <Panel title="Referral links & QR campaigns">
            <Table
              heads={['Campaign', 'Visits', 'Form submissions']}
              rows={[
                'Instagram bio',
                'USAFL club listing',
                'University QR',
                'Match day QR',
                'Golf day QR',
              ].map((p, i) => [p, scale([1680, 860, 320, 210, 82][i]), scale([19, 6, 12, 9, 15][i])])}
            />
          </Panel>
        </div>
      )}
    </div>
  )
}
function Settings() {
  const { role, setRole, s, can, dark, toggleMode, today, changeYear, show } = useClub()
  return (
    <div className="page">
      <Heading title="Settings" description="Manage your local demonstration environment." />
      <div className="two">
        <Panel
          title={
            <>
              <ShieldCheck className="accent" />
              Demo role
            </>
          }
        >
          <div className="stack">
            <p>Switch roles to preview what different volunteers can access.</p>
            {roles.map((r, i) => (
              <label className="actions cursor-pointer" key={r}>
                <input type="radio" name="role" checked={i === role} onChange={() => setRole(i)} />
                {r}
              </label>
            ))}
            <div>
              <b>Visible workspaces</b>
              <p className="mt-2 text-sm">{pages.filter((_, i) => can(i)).join(' · ')}</p>
            </div>
          </div>
        </Panel>
        <div className="stack">
          <Panel title="Preferences">
            <div className="stack">
              <div className="split">
                Theme
                <button className="btn" onClick={toggleMode}>
                  {dark ? <Sun /> : <Moon />}
                  {dark ? 'Use light mode' : 'Use dark mode'}
                </button>
              </div>
              <div className="split">
                Season
                <Filter
                  label="Active season"
                  value={String(s.year)}
                  options={['2027', '2026']}
                  set={(v) => changeYear(+v)}
                />
              </div>
            </div>
          </Panel>
          <Panel
            title={
              <>
                <FlaskConical className="amber" />
                Demo environment
              </>
            }
          >
            <div className="stack">
              <p>
                The season clock is set to {when(today, true)}. Records are fictional and saved in this
                browser. Role switching simulates permissions. No accounts, messages or payments are
                connected.
              </p>
              {role === 0 && (
                <button className="btn red" onClick={() => show('reset')}>
                  <RotateCcw />
                  Reset {s.year} demo data
                </button>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </div>
  )
}
export default function Library({ modal }: { modal?: boolean }) {
  const { page, popup, close, s, reset } = useClub()
  if (modal && popup) {
    if (popup.kind === 'article') {
      const a = handbook[+popup.id]
      return (
        <Modal title={a.title}>
          <div className="stack">
            <Tag tone="blue">{a.group}</Tag>
            {a.steps.map((step, i) => (
              <div key={i}>
                <h3>Step {i + 1}</h3>
                <p className="mt-1">{step}</p>
              </div>
            ))}
          </div>
        </Modal>
      )
    }
    if (popup.kind === 'photo') {
      const [src, title, desc] = photographs[+popup.id]
      return (
        <Modal title={title} wide>
          <img className="mb-3 rounded-lg" src={'/images/' + src + '.jpg'} alt={desc} />
          <p>{desc}</p>
        </Modal>
      )
    }
    return (
      <Modal title="Restore demo data?">
        <div className="stack">
          <p>
            This permanently replaces your local {s.year} edits with the original sample records. Other
            seasons are unaffected.
          </p>
          <div className="actions justify-end">
            <button className="btn" onClick={close}>
              Cancel
            </button>
            <button className="btn primary" onClick={reset}>
              Reset season
            </button>
          </div>
        </div>
      </Modal>
    )
  }
  return page === 9 ? (
    <Archive />
  ) : page === 10 ? (
    <Knowledge />
  ) : page === 11 ? (
    <Website />
  ) : (
    <Settings />
  )
}
