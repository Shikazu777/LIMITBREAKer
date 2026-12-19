// Visual regression fixture only. Never write illustrative scores or earnings to a player's account.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    timezoneId: 'Asia/Kolkata',
    reducedMotion: 'reduce',
  })
  page.setDefaultTimeout(10000)
  let gold = false
  await page.route('**/api/state', async (route) => {
    const response = await route.fetch()
    const state = await response.json()
    assert.ok(state.demo && state.history.length, 'Use the isolated demo')
    const { history, day, plan, stats, wallet, estimate } = state
    Object.assign(history[0], {
      rank: gold ? 'SSS' : 'A',
      position: 247,
      population: 12480,
      score: gold ? 972 : 832,
    })
    // Next reminder falls at 17:00 IST.
    state.now = Date.UTC(2026, 11, 16, 11, 5, 42)
    state.next = Date.UTC(2027, 0, 13)
    Object.assign(stats, { level: 24, xp: 5952 })
    Object.assign(history[0], { consistency: 98 })
    stats.skills.forEach((skill, i) => {
      skill.level = [42, 36, 38, 35, 39, 44, 32, 30][i]
      skill.xp = (skill.level - 10) * 10 + 8
      skill.parts = skill.parts.map(() => 0)
      skill.parts[0] = Math.round(skill.xp * 0.72)
      skill.parts[1] = skill.xp - skill.parts[0]
    })
    stats.combatPower = stats.skills.reduce((sum, x) => sum + x.level * 10, 0)
    stats.attributes = [42, 38, 35, 44, 32]
    Object.assign(estimate, { score: 832, rank: 'A' })
    estimate.breakdown.forEach((f, i) => (f.points = [270, 225, 117, 150, 70][i]))
    plan.targets = { 'Push-up': 10, Squat: 20, Plank: 60 }
    Object.assign(day, {
      walkMetres: 4200,
      done: [0, 1, 2, 3, 5, 7],
      sessions: Object.entries(plan.targets).map(([exercise, count]) => ({
        verified: true,
        exercise,
        count: exercise === 'Push-up' ? count + 2 : count,
        target: count,
      })),
    })
    state.n = 90
    state.week = 12
    state.battles[state.week] = {
      ...state.battles[0],
      week: 12,
      name: 'Kurogane',
      enemy: [40, 36, 34, 42, 32],
      arc: 'The Fallen Kingdom',
      progress: 78,
      ready: true,
      completion: 79,
      remainingHours: 62,
    }
    Object.assign(wallet, {
      available: 54000,
      reserved: 6000,
      paid: 84000,
      earned: 144000,
      entries: [
        {
          id: 'today',
          ref: 'Today’s commitments',
          at: state.now,
          source: 'Budget',
          destination: 'Available',
          amount: 1200,
        },
        {
          id: 'pending',
          ref: 'Withdrawal',
          at: state.now - 86400000,
          source: 'Available',
          destination: 'Reserved',
          amount: 6000,
        },
        {
          id: 'paid',
          ref: 'Withdrawal paid',
          at: state.now - 2 * 86400000,
          source: 'Reserved',
          destination: 'Paid',
          amount: 84000,
        },
        {
          id: 'reserve',
          ref: 'Withdrawal',
          at: state.now - 3 * 86400000,
          source: 'Available',
          destination: 'Reserved',
          amount: 84000,
        },
        {
          id: 'prior',
          ref: 'Earlier credits',
          at: state.now - 4 * 86400000,
          source: 'Budget',
          destination: 'Available',
          amount: 142800,
        },
      ],
    })
    await route.fulfill({ response, json: state })
  })
  await page.route('**/api/board', async (route) => {
    await route.fulfill({
      json: {
        runs: [Date.UTC(2026, 11, 13)],
        total: 12480,
        rows: ['VoidHunter', 'FastResolve', 'Kaizen'].map((name, i) => ({
          name,
          avatar: i % 2,
          position: i + 1,
          population: 12480,
          me: false,
          consistency: 98 - i,
          score: 849 - i,
          move: null,
        })),
      },
    })
  })
  await page.goto(process.env.BASE ?? 'http://localhost:3410')
  const see = (x) => page.getByText(x, { exact: true }).first().waitFor()
  const btn = (name) => page.getByRole('button', { name, exact: true }).click()
  const shot = async (name) => {
    await page.evaluate(() => document.fonts.ready)
    await page.screenshot({ path: '.dev/example-' + name + '.png', animations: 'disabled' })
  }
  await see('78%')
  await see('+2 EXTRA')
  await see('4.2 / 5.0 km')
  await shot('home')
  await btn('Rank tiers')
  await see('CURRENT')
  await shot('tiers')
  await btn('[ CLOSE // CONFIRM ]')
  await btn('STATS')
  await see('Horizontal push')
  await shot('stats')
  await btn('RIVALS')
  await btn('Toji Fushiguro')
  await see('Chest · Push-up')
  await shot('xray')
  await btn('Back')
  await btn('STATS')
  await btn('GLOBAL RANK')
  await see('832 / 1,000')
  await see('A-CLASS • #247')
  await see('VoidHunter')
  await shot('rank')
  await btn('LEDGER')
  await see('Withdrawn')
  for (const label of ['₹1,440 / ₹3,000', '₹540', '₹60', '₹840']) await see(label)
  await shot('ledger')
  await btn('[ WITHDRAW ₹540 ]')
  await see('Reserve ₹540 for review in the simulation?')
  await btn('Cancel')
  gold = true
  await page.reload()
  await see('SSS-CLASS • #247')
  await see('78%')
  await shot('sss-home')
  console.log('Populated Home, score breakdown and simulated withdrawal preview passed')
} finally {
  await browser.close()
}
