import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4187 } })
const base = server.resolvedUrls.local[0]
const browser = await (process.env.WEBKIT ? webkit : chromium).launch({
  executablePath: process.env.BROWSER_PATH,
})
const p = await browser.newPage({ viewport: { width: 1440, height: 920 } })
const errors = []
p.setDefaultTimeout(4500)
p.on('pageerror', (e) => {
  errors.push(e.message)
  console.error(e)
})
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const open = async (path) => {
  await p.goto(base + '#' + path)
  await p.locator('main h1').first().waitFor()
}
const btn = (name, scope = p) => scope.getByRole('button', { name, exact: true })
const click = (name, scope) => btn(name, scope).click()
const tab = (name) => p.getByRole('tab', { name, exact: true }).click()
const modal = p.getByRole('dialog')
const input = (name) => modal.locator('[name="' + name + '"]')
const submit = () => modal.locator('button[type=submit]').click()
const exit = () => click('Close', modal)
const read = () => p.evaluate(() => JSON.parse(localStorage.getItem('bulldogs:v1:season2027')))
const routes = [
  'command-centre',
  'recruitment',
  'membership',
  'football',
  'calendar',
  'sponsorship',
  'finance',
  'merchandise',
  'council',
  'archive',
  'knowledge',
  'analytics',
  'settings',
]
try {
  await open('command-centre')
  assert.deepEqual(await p.locator('.kpi strong').allTextContents(), [
    '112',
    '38',
    '47',
    '$32,500',
    '$48,250',
    '84%',
  ])
  for (let i = 0; i < 6; i++) {
    await p.locator('.kpi').nth(i).click()
    await modal.locator('.plot').waitFor()
    await exit()
  }
  await click('Full briefing')
  await exit()
  await click('Toggle dark mode')
  await click('Toggle sidebar')
  await p.reload()
  await p.locator('.dark .collapsed').waitFor()
  await click('Toggle sidebar')
  await click('Toggle dark mode')
  await click('Select season')
  await p.getByRole('menuitem', { name: '2026 Season' }).click()
  await p.locator('.kpi strong').first().filter({ hasText: '97' }).waitFor()
  await click('Select season')
  await p.getByRole('menuitem', { name: '2027 Season' }).click()
  await click('Notifications')
  await p.getByRole('menuitem', { name: 'Mark all as read' }).click()
  await click('Recruitment')
  await p.locator('.board').waitFor()
  assert.equal(await p.locator('.prospect').count(), 66)
  await click('Show notes')
  await p.locator('.prospect-info').first().waitFor()
  await click('Hide notes')
  await click('3 overdue')
  assert.equal(await p.locator('.prospect').count(), 3)
  await click('3 overdue')
  const rect = await btn('Edit Noah Sullivan').boundingBox()
  await p.mouse.move(rect.x + 40, rect.y + 50)
  await p.mouse.down()
  await p.mouse.move(rect.x + 70, rect.y + 55, { steps: 4 })
  await p.mouse.move(rect.x + 340, rect.y + 75, { steps: 15 })
  await p.mouse.up()
  await p.locator('.lane').nth(1).getByText('Noah Sullivan').waitFor()
  // dnd-kit intercepts document clicks for 50 ms after a drop.
  await p.waitForTimeout(80)
  await click('Add prospect')
  await input('name').fill('Test Recruit')
  await input('source').selectOption('Google')
  await input('owner').selectOption('Olivia Chen')
  await input('notes').fill('Played rugby')
  await submit()
  await click('Edit Test Recruit')
  assert.equal(await input('notes').inputValue(), 'Played rugby')
  await modal.getByLabel('Pipeline stage').selectOption('5')
  await submit()
  await p.reload()
  await p.locator('.board').waitFor()
  assert.equal((await read()).members.length, 113)
  await tab('Analytics')
  await p.getByText('Recruitment sources').waitFor()
  await click('Search Bulldogs OS')
  await modal.locator('input').fill('Test Recruit')
  await p.keyboard.press('Enter')
  await p.getByText('Activity timeline').waitFor()
  await click('Record payment')
  await click('Command Centre')
  await p.getByText('$48,400').waitFor()
  console.log('Dashboard, settings, dropdowns, drag, CRM conversion, search and dues passed')
  await click('Football Operations')
  await tab('Team selection')
  await p.getByRole('checkbox').and(p.locator(':enabled')).first().check()
  await tab('Nationals readiness')
  await p.getByRole('checkbox').and(p.locator(':enabled')).first().click()
  await p.reload()
  await tab('Team selection')
  assert.equal(await p.locator('input:checked').count(), 1)
  await click('Calendar & Events')
  await click('New event')
  await input('title').fill('Team breakfast')
  await input('place').fill('Clubrooms')
  await submit()
  await click('Register me', modal)
  await click('Cancel registration', modal)
  await exit()
  await tab('Agenda')
  await p.getByText('Team breakfast', { exact: true }).waitFor()
  await click('Council & Governance')
  await click('New task')
  await input('title').fill('Book the oval')
  await submit()
  await click('Book the oval')
  await input('status').selectOption('Complete')
  await submit()
  await p.locator('.task-board .lane').last().getByText('Book the oval').waitFor()
  await click('Sponsorship')
  await click('Add sponsor')
  await input('name').fill('City Bank')
  await input('value').fill('100')
  await input('stage').selectOption('Active')
  await submit()
  await tab('Activations')
  await p.getByText('City Bank', { exact: true }).waitFor()
  await click('Finance')
  await tab('Invoices')
  await btn('Record payment').first().click()
  await click('Merchandise')
  await click('New order')
  await input('name').fill('Sam Green')
  await submit()
  await tab('Orders')
  await p.getByText('Sam Green').waitFor()
  await click('Command Centre')
  await p.getByText('$49,825').waitFor()
  await click('Knowledge Base')
  await click('How do I welcome a new player?')
  await click('Onboard a new player')
  await exit()
  console.log(
    'Team selection, event registration, tasks, sponsorship, invoices, shop and handbook passed',
  )
  for (let [role, hidden] of [
    ['Coach', 'Finance'],
    ['Recruitment officer', 'Football Operations'],
    ['Treasurer', 'Recruitment'],
    ['Council member', ''],
  ]) {
    await click('User profile')
    await p.getByRole('menuitem', { name: role }).click()
    if (hidden) assert.equal(await btn(hidden).count(), 0)
  }
  for (const width of [1366, 390]) {
    await p.setViewportSize({ width, height: 850 })
    for (const route of routes) {
      await open(route)
      const check = async () => {
        await p.waitForTimeout(140)
        const w = await p.evaluate(() => document.documentElement.scrollWidth)
        if (w > width + 1)
          console.log(
            await p.evaluate(() =>
              [...document.querySelectorAll('body *')]
                .filter(
                  (e) =>
                    e.getBoundingClientRect().right > window.innerWidth + 1 &&
                    !e.closest('.table-scroll,.board-wrap,.tabs'),
                )
                .map((e) => [e.tagName, e.className, e.getBoundingClientRect().right])
                .slice(0, 12),
            ),
          )
        assert.ok(w <= width + 1, route + ' width ' + w + ' > ' + width)
      }
      await check()
      for (const t of await p.getByRole('tab').all()) {
        await t.click()
        await check()
      }
    }
  }
  await click('Open menu')
  await click('Recruitment')
  await click('Edit Maya Foster')
  assert.ok(await modal.evaluate((el) => el.scrollWidth <= el.clientWidth + 1))
  await click('Today', modal)
  await input('notes').fill('Met at training')
  await submit()
  await modal.waitFor({ state: 'hidden' })
  assert.equal((await read()).prospects.find((p) => p.name === 'Maya Foster').notes, 'Met at training')
  assert.deepEqual(errors, [])
  console.log('Role restrictions, all routes, tabs and viewport checks passed')
} finally {
  await browser.close()
  await server.close()
}
