import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const url = process.env.BASE ?? 'http://localhost:3410'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
})
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(8000)
  const errors = []
  p.on('pageerror', (e) => {
    errors.push(e.message)
    console.log(e.message)
  })
  p.on('console', (msg) => {
    if (msg.type() === 'error') console.log(msg.text().slice(0, 160))
  })
  await p.goto(url)
  const see = (x) => p.getByText(x, { exact: true }).first().waitFor()
  const click = (x) => p.getByText(x, { exact: true }).first().click()
  const button = (name) => p.getByRole('button', { name, exact: true }).first().click()
  const input = (name, value) => p.getByLabel(name, { exact: true }).fill(value)
  const shot = async (name) => {
    await p.waitForTimeout(450)
    await p.screenshot({ path: '.dev/' + name + '.png' })
  }
  if (process.env.SIGNUP) {
    const email = 'browser' + Date.now() + '@example.com'
    await input('Email', email)
    await input('Password', 'testing12345')
    await p.getByRole('button', { name: 'Create account' }).click()
    await see('Code')
    const code = JSON.parse(
      readFileSync('.dev/mail/' + createHash('sha256').update(email).digest('hex') + '.json'),
    ).code
    await input('Code', code)
    await p.getByRole('button', { name: 'Verify email' }).click()
    await input('Username · 3–20 letters, digits or _', 'Hunt' + Date.now().toString().slice(-6))
    await input('Age · 18 or older', '24')
    await click('Continue')
    await click('Warrior')
    await click('Continue')
    await p.getByRole('switch').click()
    await click('Start observation')
  }
  await button('All quests')
  await see('Today’s Quests')
  await button('Back')
  await shot('home')
  await button('Stats')
  await button('Attributes')
  await see('Horizontal push')
  await button('Strength details')
  await button('Strength details')
  await see('Horizontal push')
  await button('Learning')
  if (await p.getByText('Stop and reassess', { exact: true }).count()) await click('Stop and reassess')
  await p.getByText(/Stop and reassess · Completed/).waitFor()
  await button('Home')
  await button('Weekly boss')
  await button('Weekly goals')
  await see('Quest completion')
  await see('Attribute practice')
  await shot('story')
  await button('Weekly goals')
  await button('Ledger')
  await see('Withdrawn')
  await button('Stats')
  await button('Leaderboard')
  await see(process.env.SIGNUP ? 'No ranked players yet' : 'VoidHunter')
  if (!process.env.SIGNUP) {
    await button('Player VoidHunter')
    await p.getByText(/public player profile/i).waitFor()
    await see('Knowledge')
    const fields = await p.evaluate(async () => {
      const res = await fetch('/api/board', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer ' + sessionStorage.getItem('lb'),
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ rank: 'E', page: 0 }),
      })
      return Object.keys((await res.json()).rows[0]).sort()
    })
    assert.deepEqual(
      fields,
      [
        'name',
        'avatar',
        'me',
        'position',
        'population',
        'score',
        'consistency',
        'move',
        'method',
        'attributes',
        'skills',
        'medals',
      ].sort(),
    )
  }
  await shot('rank')
  await button('Full leaderboard')
  await click('SSS')

  await button('Rivals')
  await button('Toji Fushiguro')
  await button('Front')
  await button('Back view')
  await click('Upper back')
  await see('Upper back · Plank')
  await click('Shoulders')
  await see('Shoulders · Plank')
  await button('Backstory')
  await see('Background')
  await button('Rival')
  await click('Select Rival')
  await see('View focus')
  await shot('selected-rival')
  await click('System coaching')
  await click('Regular')
  await click('Strict')
  await click('Save preferences')
  await click('Check in')
  await see('Earlier messages')
  await p.reload()
  await button('Rivals')
  await see('View focus')
  await button('Levi Ackerman')
  await p.getByText(/160 cm.*65 kg/).waitFor()
  await click('Select Rival')
  await see('View focus')
  await click('System coaching')
  assert.equal(await p.getByText('Earlier messages').count(), 0)
  await click('Off')
  await click('Save preferences')
  await see('Settings saved')
  await button('Back')

  await button('Home')
  await button('Notifications')
  await button('View All Alerts')
  await see('Inbox')
  await see('Rival updated')
  await button('Schedule')
  await see('Quest reminders')
  await button('Close alerts')
  await button('Player profile')
  await click('Coach')
  await input('Ask about training, meals or progress', 'meal ideas')
  await click('Ask coach')
  await p.getByText(/Log your usual meals|Start by logging/).waitFor()
  await p.getByLabel('Back', { exact: true }).click()
  await click('Data & Privacy')
  await p.getByRole('switch').first().click()
  await click('Save privacy settings')

  await click('Account & Subscription')
  await see('Export my data')
  await button('Back')
  await button('Home')
  await button('All quests')
  await click('Take a Walk')
  await input('Total walked today (km)', '4.2')
  await click('Save distance')
  await see('4.2 / 5.0 km')
  await button('All quests')
  await click('Log Your Meals')
  await button('Daily targets')
  for (const [label, value] of [
    ['Calories (kcal)', '2200'],
    ['Protein (g)', '140'],
    ['Carbs (g)', '260'],
    ['Fat (g)', '75'],
  ])
    await input(label, value)
  await button('Save targets')
  await see('0 / 2,200 kcal')
  await button('Log Meal')
  await click('Confirm meal')
  await button('Dismiss notification')
  await see('116 / 2,200 kcal')
  await button('Edit Dal')
  await input('Calories (kcal)', '138')
  await click('Save correction')
  await p
    .getByText(/138 kcal/)
    .first()
    .waitFor()
  await p.getByLabel('Back', { exact: true }).click()
  await click('Drink Water')
  await click('Log 250 ml')
  await p.getByText(/ml logged/).waitFor()
  await p.getByLabel('Back', { exact: true }).click()
  await button('Back')
  await button('Train')
  await button('Guided')
  await input('Practice reps', '6')
  await button('Save practice')
  await p
    .getByText(/× 6 · Steady/)
    .first()
    .waitFor()
  await click('Manual log')
  await input('reps', '12')
  await click('Save training')
  await see('View progress')
  await click('View progress')
  await button('History')
  await click('Personal records & training history')
  await see('Training history')
  await button('Back')

  await button('Train')
  await shot('training')
  await click('Start camera session')
  await see('Finish Session')
  await p.getByText(/Step into view/).waitFor({ timeout: 25000 })
  await shot('capture')
  assert.ok(await p.getByRole('button', { name: 'Home', exact: true }).isDisabled())
  await click('Pause')
  await see('Resume')
  await click('Cancel session')
  if (process.env.SIGNUP) {
    await button('Player profile')
    await click('Account & Subscription')
    await click('Delete account')
    await input('Type DELETE', 'DELETE')
    await click('Permanently delete')
    await see('Email')
    await p.goto(url + '/admin')
    await input('Admin key', process.env.ADMIN_KEY)
    await click('Load dashboard')
    await see('Audit trail')
  }
  assert.deepEqual(errors, [])
  console.log('Browser workflow passed')
} finally {
  await browser.close()
}
