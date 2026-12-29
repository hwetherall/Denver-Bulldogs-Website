import assert from 'node:assert/strict'
import { chromium, webkit } from 'playwright'
import { preview } from 'vite'
const server = await preview({ preview: { host: '127.0.0.1', port: 4193 } })
const base = server.resolvedUrls.local[0]
const browser = await (process.env.WEBKIT ? webkit : chromium).launch()
const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
const p = await ctx.newPage()
ctx.setDefaultTimeout(6500)
const errors = []
p.on('pageerror', (e) => errors.push(e.stack))
p.on('console', (m) => {
  if (m.type() === 'error') errors.push(m.text())
})
const btn = (name, scope = p) => scope.getByRole('button', { name, exact: true })
const link = (name, scope = p) => scope.getByRole('link', { name, exact: true })
const field = (name) => p.locator('[name="' + name + '"]')
const record = () => p.evaluate(() => JSON.parse(localStorage.getItem('bulldogs:v1:season2027')))
const nav = p.getByRole('navigation', { name: 'Main' })
async function enter() {
  await field('name').fill('New Footy Fan')
  await field('email').fill('new-fan@example.org')
}
try {
  await p.goto(base)
  await p.locator('.db-hero h1').waitFor()
  assert.equal(await p.locator('aside').count(), 0)
  const os = await ctx.newPage()
  await os.goto(base + '#recruitment')
  await os.locator('.board').waitFor()
  await btn('Next slide').click()
  await link('Join the Team').click()
  assert.equal(await field('program').inputValue(), 'Women’s')
  await enter()
  await field('message').fill('Ready for a first kick')
  await field('date').selectOption('e0')
  await btn('Submit enquiry').click()
  await p.getByText('Thanks for your interest!').waitFor()
  await btn('Edit New Footy Fan', os).waitFor()
  const prospect = (await record()).prospects[0]
  assert.ok(prospect.web && prospect.stage === 0 && prospect.notes.includes('Ready for a first kick'))
  await link('Schedule', nav).click()
  await p.locator('.db-list').waitFor()
  await btn('Calendar & Events', os).click()
  await btn('New event', os).click()
  const dialog = os.getByRole('dialog')
  await dialog.getByLabel('Event title').fill('Skills afternoon')
  await dialog.getByLabel('Venue').fill('City Park')
  await btn('Create event', dialog).click()
  await btn('Edit event', dialog).waitFor()
  await p.waitForFunction(() =>
    JSON.parse(localStorage.getItem('bulldogs:v1:season2027')).events.some(
      (e) => e.title === 'Skills afternoon',
    ),
  )
  assert.equal(await p.getByText('Skills afternoon').count(), 0)
  await btn('Edit event', dialog).click()
  await dialog.getByLabel(/List on the club website/).check()
  await btn('Save changes', dialog).click()
  await p.getByText('Skills afternoon').waitFor()
  await os.close()
  await btn('Our Club').click()
  await link('Partners', nav).click()
  await enter()
  await field('company').fill('Skyline Coffee')
  await field('tier').selectOption('Gold')
  await btn('Submit enquiry').click()
  await p.getByText('Partnership enquiry saved').waitFor()
  assert.equal((await record()).sponsors[0].tier, 'Gold')
  await link('Home', nav).click()
  await link('Match Details').click()
  const ics = decodeURIComponent(await link('Add to calendar').getAttribute('href'))
  assert.ok(ics.includes('DTSTART;TZID=America/Denver:20270717T130000'))
  await field('name').fill('Supporter Example')
  await btn('RSVP').click()
  await p.getByText(/RSVP is saved/).waitFor()
  assert.ok((await record()).events[2].guests.includes('Supporter Example'))
  await link('Schedule', nav).click()
  await btn('Matches').click()
  assert.equal(await p.locator('.db-list a').count(), 3)
  await btn('Results').click()
  await p.getByText('W 46–31').waitFor()
  await btn('Training').click()
  await p.locator('.db-list a').filter({ hasText: 'Skills afternoon' }).click()
  await link('Try a session').click()
  assert.equal(
    await field('date').inputValue(),
    (await record()).events.find((e) => e.title === 'Skills afternoon').id,
  )
  await link('Events', nav).click()
  await p.locator('.db-events').waitFor()
  assert.equal(await p.locator('.db-event').count(), 2)
  await p.locator('.db-event').first().click()
  await p.locator('.public-fund').waitFor()
  await link('Back to club events').click()
  await link('Shop', nav).click()
  await p.getByLabel('Club hoodie size').selectOption('L')
  await btn('Add to bag').nth(1).click()
  await btn('Increase Club hoodie L').click()
  await p.reload()
  await p.getByText('Total $120').waitFor()
  await btn('Checkout').click()
  await enter()
  await btn('Place demo order').click()
  await p.getByText('Demo order placed').waitFor()
  const { products, orders } = await record()
  assert.ok(products[1].stock === 2 && orders[0].quantity === 2 && orders[0].size === 'L')
  await link('Bulldogs OS').click()
  await btn('User profile').click()
  await p.getByRole('menuitem', { name: 'View club website' }).click()
  await p.locator('.db-hero').waitFor()
  console.log('Visitor journeys, dashboard handoff, calendar, tickets and inventory passed')
  await p.setViewportSize({ width: 390, height: 844 })
  await p.waitForFunction(() => innerWidth === 390)
  await p.evaluate(() => document.fonts.ready)
  await btn('Open menu').click()
  await btn('Our Club').click()
  await link('Teams', nav).click()
  await btn('Women’s team').click()
  await p.getByText('Women’s football').waitFor()
  await link('Play with us').click()
  assert.equal(await field('program').inputValue(), 'Women’s')
  for (const width of [320, 390, 768, 1024, 1440]) {
    await p.setViewportSize({ width, height: 850 })
    for (const route of [
      '',
      'join',
      'club',
      'teams',
      'schedule',
      'events',
      'fixture/e2',
      'news',
      'news/dallas',
      'partners',
      'shop',
    ]) {
      const hash = '#site' + (route ? '/' + route : '')
      await p.goto(base + hash)
      await p.waitForFunction(
        (target) => document.querySelector('.db-site')?.dataset.route === target,
        route,
      )
      await p.evaluate(() => document.fonts.ready)
      await p.waitForFunction((expected) => innerWidth === expected, width)
      await p.evaluate(
        () => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))),
      )
      const w = await p.evaluate(() => document.documentElement.scrollWidth)
      if (w > width + 1)
        console.log(
          await p.evaluate(() =>
            Array.from(document.querySelectorAll('.db-site *'))
              .filter((node) => node.getBoundingClientRect().right > innerWidth + 1)
              .map((node) => [node.tagName, node.className, node.getBoundingClientRect().right])
              .slice(0, 20),
          ),
        )
      assert.ok(w <= width + 1, route + ' scrolls to ' + w + ' on ' + width)
      assert.equal(await p.getByText(/Council meeting|Poker Championship|@example.org/).count(), 0)
    }
  }
  assert.deepEqual(errors, [])
  console.log('Mobile navigation, public listing restrictions and five viewport widths passed')
} catch (error) {
  console.error(p.url(), errors, await p.locator('h1').allTextContents())
  throw error
} finally {
  await browser.close()
  await server.close()
}
