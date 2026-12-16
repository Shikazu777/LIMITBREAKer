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
  await see('Today’s Quests')
  await shot('home')
  await button('Open progression')
  await button('Strength details')
  await see('Horizontal push')
  await button('Learning')
  if (await p.getByText('Stop and reassess', { exact: true }).count()) await click('Stop and reassess')
  await p.getByText(/Stop and reassess · Completed/).waitFor()
  await button('Back')
  await button('Story')
  await see('Weekly Goals (75% to Win)')
  await shot('story')
  await button('Rankings')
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
  await click('SSS')
  await click('Profile')
  await click('Character Path')
  await button('Sena Vale')
  await click('Regular')
  await click('Strict')
  await click('Save character path')
  await click('Check in with Sena')
  await see('Earlier messages')
  await p.reload()
  await button('Profile')
  await click('Character Path')
  await see('Check in with Sena')
  await click('Off')
  await click('Save character path')
  await see('Settings saved')
  assert.equal(await p.getByText('Earlier messages').count(), 0)
  await button('Back')
  await click('Coach')
  await input('Ask about training, meals or progress', 'meal ideas')
  await click('Ask coach')
  await p.getByText(/Log your usual meals|Start by logging/).waitFor()
  await p.getByLabel('Back', { exact: true }).click()
  await click('Privacy')
  await p.getByRole('switch').first().click()
  await click('Save privacy settings')
  await see('Export my data')
  await click('Home')
  await click('Log Your Meals')
  await click('Confirm meal')
  await p
    .getByText(/g · 116 kcal · 9 g protein/)
    .first()
    .waitFor()
  await p.getByText('Dal', { exact: true }).first().click()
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
  await button('Training')
  await click('Manual log')
  await input('reps', '12')
  await click('Save training')
  await see('View progress')
  await click('View progress')
  await button('History')
  await click('Personal records & training history')
  await see('Training history')
  await button('Back')
  await button('Back')
  await button('Home')
  await button('Training')
  await click('Start camera session')
  await see('Finish session')
  await p.getByText('Step into view', { exact: true }).waitFor({ timeout: 25000 })
  await click('Cancel session')
  if (process.env.SIGNUP) {
    await click('Profile')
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
