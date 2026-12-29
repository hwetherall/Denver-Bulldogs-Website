Build a beautiful, high-fidelity, fully interactive web application called **Bulldogs OS**, the internal operating system for the Denver Bulldogs Australian Rules Football Club, a volunteer-run sporting organisation competing in the USAFL.

## Vision

Bulldogs OS is the single source of truth for the club's council, coaches and operational leadership. Its purpose is to help the Denver Bulldogs become the best-run amateur Australian Rules Football club in North America.

It should feel like a serious, modern SaaS product built specifically for a sporting organisation, not a generic sports website or WordPress admin panel.

## Design direction

- Premium, minimalist, sophisticated and information-dense.
- Draw design inspiration from Linear, Stripe, Vercel and modern Formula 1 performance dashboards.
- Use deep navy blue, white and red as the club's brand colours.
- Light mode by default, with a dark mode toggle.
- Clean typography using Inter.
- Restrained use of colour, generous whitespace, subtle borders and minimal shadows.
- Responsive across desktop, tablet and mobile.
- Avoid excessive gradients, rounded cards, decorative illustrations and generic AI-generated design patterns.
- Use Lucide icons and polished, interactive data visualisations.

## Navigation

Create a collapsible left-hand sidebar featuring:

**Club Operations**
- Command Centre
- Recruitment
- Membership
- Football Operations
- Calendar & Events

**Commercial**
- Sponsorship
- Finance
- Merchandise

**Club Administration**
- Council & Governance
- Club Archive
- Knowledge Base
- Website Analytics
- Settings

Include a global search bar, notifications, season selector and user profile in the top navigation.

## 1. Command Centre

The default landing page should be titled "State of the Bulldogs" with the subtitle "2027 Season — Club Performance Overview."

Display a countdown to the 2027 USAFL National Championships on October 15, 2027.

Create six headline KPI cards:

- Active Members: 112
- Recruitment Pipeline: 38
- Average Training Attendance: 47
- Sponsorship Revenue: $32,500
- Club Cash Balance: $48,250
- Membership Retention: 84%

Each metric should show its change against the previous period and progress against an annual target where appropriate.

Below these, create:

- An interactive recruitment funnel.
- Membership growth over time.
- Training attendance trends.
- Men's and women's football program breakdowns.
- Revenue versus expenditure chart.
- Upcoming fixtures and events.
- Outstanding council action items.
- Recent club activity feed.
- Progress against strategic objectives.

Include an executive summary panel entitled "Council Briefing" highlighting positive developments, emerging risks and decisions requiring attention.

## 2. Recruitment CRM

This should be the flagship feature of Bulldogs OS.

Build a fully interactive Kanban board tracking prospective players through the following stages:

1. New enquiry
2. Contacted
3. Training invited
4. First training attended
5. Regular attendee
6. Registered member
7. Active player

Each prospective player card should include:

- Name and avatar
- Men's or women's program
- Recruitment source
- Assigned Bulldogs member
- Date of enquiry
- Last contact
- Next action
- Previous sporting experience
- Notes

Allow users to drag players between stages, add prospects, assign recruitment owners, update notes and filter by recruitment source or program.

Include alerts for prospective players who haven't been contacted within 48 hours.

Include recruitment analytics showing conversion rates, time spent at each stage, recruitment source effectiveness and year-on-year performance.

Recruitment sources should include Instagram, Google, member referrals, community events, university outreach, Australian expat communities and walk-ins.

## 3. Membership

Create a searchable membership database with realistic fictional player profiles.

Include:

- Membership status
- Dues payment status
- Years at the club
- Football program
- Training attendance
- Games played
- Volunteer contributions
- Nationals availability
- Emergency contact status

Display membership growth, retention, unpaid dues and returning versus new players.

Include a retention watchlist identifying members whose attendance has recently declined, so club leadership can personally check in with them.

Create individual member profile pages with activity timelines.

## 4. Football Operations

Provide separate views for the men's and women's programs, including firsts and reserves where applicable.

Include:

- Squad lists
- Upcoming fixtures
- Player availability
- Training attendance
- Match results
- Team selection interface
- Coaching announcements
- Season objectives
- Nationals preparation

Create an interactive Nationals readiness dashboard showing player availability, squad depth, registrations, travel arrangements and accommodation requirements.

The objective is to help coaches and football leadership prepare for a successful Nationals campaign.

## 5. Sponsorship

Create a commercial CRM for managing existing and prospective sponsors.

Include:

- Sponsorship pipeline
- Active sponsorship agreements
- Renewal dates
- Sponsorship tiers
- Contract values
- Relationship owners
- Outstanding deliverables
- Revenue targets

Create a Bulldogs Business Network directory showcasing businesses associated with current and former members.

Include sponsor activation tracking to ensure the club delivers its contractual commitments.

## 6. Finance

Build a financial overview suitable for a volunteer club treasurer.

Include:

- Cash balance
- Annual budget
- Revenue and expenditure
- Membership dues
- Sponsorship income
- Merchandise sales
- Event profitability
- Outstanding invoices
- Budget versus actual
- Nationals expenditure forecasts

Provide monthly and annual views, category filters and interactive charts.

## 7. Calendar & Events

Build a central club calendar containing:

- Training sessions
- Match days
- Social events
- Council meetings
- Fundraisers
- Annual golf day
- Recruitment events
- USAFL Nationals

Allow users to switch between calendar and agenda views.

Include event registrations, attendance estimates, assigned organisers, event budgets and operational checklists.

## 8. Council & Governance

Create a workspace for the volunteer club council.

Include:

- Council member directory
- Responsibilities and portfolios
- Strategic objectives
- Meeting agendas
- Meeting minutes
- Action items
- Decision register
- Annual operating plan
- Governance documents

Create an interactive task board with owners, priorities, deadlines and completion status.

Include a strategic objectives tracker showing measurable annual goals and progress against them.

## 9. Club Archive

Build a digital museum celebrating the Denver Bulldogs' history and culture.

Include:

- Premiership history
- Honour rolls
- Best and fairest awards
- Life members
- Historical team photographs
- Past presidents and coaches
- Club records
- Alumni directory
- Historical season results

Use an elegant editorial layout that feels more like a professional sporting institution's archive than a database.

## 10. Knowledge Base

Build a searchable internal club handbook covering:

- How to organise a match day
- How to onboard a new player
- How to run a fundraising event
- Sponsorship processes
- Council handover procedures
- USAFL registration requirements
- Nationals logistics
- Club policies and procedures

Include an "Ask Bulldogs OS" conversational search interface that demonstrates how an AI assistant could answer questions using the club's institutional knowledge.

## 11. Website Analytics

Show how the public-facing Denver Bulldogs website contributes to club growth.

Include:

- Website visitors
- Recruitment enquiries
- Visitor-to-enquiry conversion rate
- Traffic sources
- Most popular pages
- Referral links
- QR code campaign performance
- Sponsorship enquiries
- Event registrations

Connect website analytics conceptually to the recruitment CRM so the council can understand the entire journey from website visitor to active footballer.

## 12. Merchandise

Include product inventory, sales performance, stock alerts, outstanding orders and merchandise profitability.

## Prototype requirements

- Use React, TypeScript, Tailwind CSS, shadcn/ui, Recharts and Lucide icons, or equivalent modern technologies supported by the environment.
- Populate every page with realistic, internally consistent fictional demonstration data.
- Clearly identify the application as a demonstration environment.
- Make all navigation functional.
- Make filters, search, tabs, dropdowns, date selectors, modal forms and Kanban interactions functional.
- Persist demonstration changes locally wherever possible.
- Include detailed drill-down views when users click headline metrics.
- Demonstrate role-based access for council members, coaches, recruitment officers and the treasurer.
- Do not require API keys, authentication services, live integrations or external databases to run the prototype.
- Structure the application so a real backend and authentication can be integrated later.
- Avoid placeholder pages, dead buttons and unfinished sections.

Prioritise the Command Centre and Recruitment CRM as the most polished, impressive features.

The finished application should be sufficiently compelling that, when presented to the Denver Bulldogs council, members can immediately understand how it would improve their respective areas of responsibility.

The guiding philosophy is:

**Automate the administration, not the relationships.**

**Out-recruit. Out-organise. Out-retain. Outperform.**

Build the application now.