# Bulldogs OS

A local, interactive demonstration for the Denver Bulldogs Australian Rules Football Club. The original project brief is in [prompt.md](./prompt.md).

## Run locally

Use a recent Node.js release and npm. Install with `npm ci`, then run `npm run dev` and open the local URL printed by Vite. The application has no API keys, remote database, authentication or runtime dependency on a hosted service.

- `npm run build` type-checks the project and writes the production bundle to `dist/`.
- `npm run preview` serves that bundle locally. Routes use URL hashes.
- `npm test` builds and runs an end-to-end Chromium smoke test against a temporary local preview. Run `npx playwright install chromium webkit` once if the browsers are missing. To repeat the suite in WebKit, use `WEBKIT=1 npm test`.

## Council walkthrough

1. Open any Command Centre metric for monthly history, a goal and detail. Click a funnel band to see the people behind it.
2. Open Recruitment. Filter overdue enquiries, turn on **Show notes**, then open a card. Log personal contact with **Today**, assign an owner and save. Drag a card or use the stage selector, including on touch devices.
3. Move a prospect to Registered member. Find their new profile with Command-K or Control-K. Record dues and check the Finance balance.
4. Open the Nationals countdown. Compare squads and update travel, accommodation and registration. In Council, assign the travel budget decision and move it through the task board.
5. Use the profile menu to switch between council, coach, recruitment and treasurer perspectives. Return to the council role and use Settings to reset the current season after a presentation.

## Demo assumptions

- Data is fictional. The default snapshot is July 12, 2027, 95 days before October 15. The 2026 view is a separate snapshot. Countdown, follow-up warnings and event views use the selected season’s demo date. The 48-hour threshold is represented as two calendar days.
- The 38 open prospects exclude registered members and active players. The funnel counts everyone who has reached each stage or progressed beyond it. Stage times are based on recorded history. Dragging an uncontacted prospect to Contacted logs the demo date. Default next actions advance with the stage, while custom actions remain intact.
- Sponsorships marked active, paid dues, merchandise orders and paid invoices contribute to the cash balance. Inventory costs and other expenditures are modelled as previously paid. Monthly allocations and charts are illustrative. No money moves and no messages are sent.
- Browser local storage holds changes separately for each season. Switching roles simulates access to modules. It does not secure records. Use fictional personal details only. Ask Bulldogs OS matches questions to the included handbook locally. Its answers and the sample club policies are illustrative.
- React and TypeScript components use Tailwind CSS, Radix UI primitives, Lucide, Recharts and dnd-kit. `src/data.ts` defines the entities, derived totals and fixtures. `src/club.tsx` owns navigation, role selection, the current season and persistence. Replace its local repository and demo identity with authenticated data access and server-side authorisation before production use.

## Assets

The crest and club photographs come from the [Denver Bulldogs](https://www.denverbulldogs.com/). Championship context comes from the [USAFL club profile](https://aussierulesusa.com/clubs/denver-bulldogs-9325/) and the [women’s program history](https://www.denverbulldogs.com/womens-team). Other historical records are fictional. The mountain photograph is from [Unsplash](https://images.unsplash.com/photo-1512273222628-4daea6e55abb). Sample portraits are from [Random User](https://randomuser.me/). Photographs are illustrative and do not identify the fictional people in this demo. Review asset permissions before public distribution.

## Public website

The root URL opens the Denver Bulldogs website. Use the **Bulldogs OS** link in the footer or open `#command-centre` to get to the dashboard. The profile menu and Website Analytics both link back to the website. The site follows the selected demo season.

- **Play With Us** at `#site/join` creates a website prospect in Recruitment. The first entry for each email is retained. The preferred session and message appear in the notes.
- **Our Club → Partners** at `#site/partners` shows active sponsors. Enquiries enter Sponsorship with contact details visible in the sponsor editor.
- **Schedule** at `#site/schedule` lists public calendar entries and team results. In Calendar & Events, tick **List on the club website** to include a new entry. Council meetings are always excluded. RSVPs appear in the attendee list. Calendar downloads assume a two-hour slot for regular club dates.
- **Events** at `#site/events` lists published fundraisers and club socials. Opening a fundraiser takes the visitor to the existing ticket page. The club crest there returns to the events list.
- **Shop** at `#site/shop` shares stock with Merchandise. The bag lasts for the tab session. Placing a demo order creates paid, pending pickup items and updates the demo balance.

`npm run test:website` runs the public journeys, checks that a new enquiry appears in a second tab and tests widths from 320 to 1440 pixels. The public routes and internal workspace are a single local prototype. Entries, photos, news, prices, player identities and merchandise are illustrative. Do not use real personal information. Browser storage and demo roles offer no access control. Before a public launch, separate the public data from the internal records and connect forms and checkout to authenticated server-side services. The external contact and social links point to the [club’s existing channels](https://www.denverbulldogs.com/contact).

## Events & Fundraising Centre

Open `#fundraising` from the council account for the $50,000 annual net fundraising goal, event calendar, creation wizard and operating plans. Fundraiser budgets and simulated receipts are separate from the general club ledger. Try the FIFA bracket, the poker clock or the Alpine Weekend room planner. Open a display in another tab on the same origin to mirror changes. The poker social stays off the public listings until its checklist and approval steps are recorded and registration is opened. That workflow is illustrative and cannot establish real approval. Public registration and QR passes are local demos. Changes do not travel with a shared URL to another device. Run `npm run test:events` for event logic and browser tests.

## Website assets

The [USAFL Austin club page](https://aussierulesusa.com/clubs/austin-crows/) supplied the Austin Crows badge for the sample fixture. See [website image notes](./src/site/images.md) for the generated player and kit visuals. The club's [introductory guide](https://www.denverbulldogs.com/what-is-aussie-rules) provides context on the sport.
# Denver-Bulldogs-Website
# Denver-Bulldogs-Website
