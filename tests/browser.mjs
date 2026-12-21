import { chromium } from 'playwright-core'
import { strict as assert } from 'node:assert'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
const url = process.env.BASE ?? 'http://localhost:3410'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox', '--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'],
})
let p
try {
  p = await browser.newPage({ viewport: { width: 390, height: 844 } })
  p.setDefaultTimeout(6000)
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
    await see('Your goal')
    for (const title of ['Your equipment', 'Your schedule', 'Food preferences', 'Your starting plan']) {
      await click('Continue')
      await see(title)
      if (title === 'Your schedule' && (await p.evaluate(() => new Date().getDay() === 3))) {
        await click('Thursday')
        await click('Wednesday')
      }
    }
    await p.getByRole('switch').click()
    await click('Start observation')
    await click('Continue to Home')
  }
  await click('History ›')
  await see('Quest history')
  await button('Back')
  await shot('home')
  await button('Stats')
  await button('Attributes')
  await see('Horizontal push')
  await button('Strength details')
  await button('Strength details')
  await see('Horizontal push')
  assert.equal(await p.getByText(/Learning|Knowledge/).count(), 0)
  await button('Home')
  await click('Boss')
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
    await see('Recovery')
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
  await button('SSS class')

  await button('Rivals')
  await button('Strict')
  if (process.env.SIGNUP) await see('“Still weak. But you showed up.”')
  await p.reload()
  await button('Rivals')
  if (process.env.SIGNUP) await see('“Still weak. But you showed up.”')
  await button('Target muscle focus')
  await p.getByText(/Target Muscle Focus Matrix/).waitFor()
  await button('Back')
  await button('Toji Fushiguro')
  await button('Inspect')
  await button('Front')
  await button('Back view')
  await click('Upper back')
  await see('Upper back · Plank')
  await click('Shoulders')
  await see('Shoulders · Plank')
  await button('Backstory')
  await see('Background')
  await button('Rival')
  await button('Back')
  for (const name of [
    'Sung Jinwoo',
    'Roronoa Zoro',
    'Satoru Gojo',
    'Levi Ackerman',
    'Baki Hanma',
    'Rock Lee',
  ]) {
    await button(name)
    await see('Inspect')
    assert.equal(await p.getByText(/Target Muscle Focus Matrix/).count(), 0)
    await button('Inspect')
    await p.getByText(/Target Muscle Focus Matrix/).waitFor()
    await button('Back')
  }
  await shot('selected-rival')
  if (process.env.SIGNUP) {
    await button('Create Rival')
    for (const title of [
      'Rival name',
      'Description',
      'Physique archetype',
      'Training philosophy',
      'Personality',
    ])
      await input(title, 'Atlas')
    await click('Quadriceps')
    await button('Create Rival')
    await click('Atlas')
    await button('Inspect')
    await button('Activate rival')
    await see('Create Rival')
    await p.reload()
    await button('Rivals')
    await see('Atlas')
  }
  await button('Home')
  await button('Notifications')
  await button('View All Alerts')
  await see('Inbox')
  await button('Schedule')
  await see('Quest reminders')
  await button('Close alerts')
  await button('Player profile')
  await see('Edit assessment')
  await shot('profile')
  await click('Account & Subscription')
  await see('Export my data')
  await button('Home')
  await click('Take Rest')
  await click('Rest for the remainder of today')
  await click('Return to Training')
  await click('Exercise library')
  await input('Search exercises, equipment or movement', 'Bird dog')
  await click('Bird dog')
  await see('All exercises')
  await button('Home')
  await click('Nutrition')
  await button('Log Meal')
  await see('Take photo')
  if (process.env.SIGNUP) {
    await button('Take photo')
    await button('Agree and analyse')
    await p.getByText(/Uncertain or local model unavailable/).waitFor()
    await input('Find food', 'Rice')
    await click('Rice')
    await input('Estimated grams', '150')
    await p.getByText(/Estimated · [1-9]/).waitFor()
  }
  await button('Back to nutrition')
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
  await button('Personal meal note')
  await click('Confirm meal')

  await see('116 / 2,200 kcal')
  await button('Edit Dal')
  await input('Calories (kcal)', '138')
  await click('Save correction')
  await p
    .getByText(/138 kcal/)
    .first()
    .waitFor()
  await button('Home')
  await click('Water')
  await click('Log 250 ml')
  await p.getByText(/ml logged/).waitFor()
  await button('Home')
  await click('Walking')
  await button('Start walk')
  await see('GPS and step verification require the native app.')
  await button('Train')
  assert.equal(await p.getByText(/Manual log|Save training|Save practice/).count(), 0)
  await shot('training')
  await click('Start camera session')
  await see('Finish Session')
  await p.getByText(/Step into view/).waitFor({ timeout: 25000 })
  await shot('capture')
  await button('Muscles targeted')
  await see('Exercise guide only. The camera does not measure muscle activation.')
  await button('Muscles targeted')
  assert.ok(await p.getByRole('button', { name: 'Home', exact: true }).isDisabled())
  await click('Pause')
  await see('Resume')
  await click('Stop immediately')
  await p.evaluate(
    () =>
      (navigator.mediaDevices.getUserMedia = async () => {
        throw new DOMException('Denied', 'NotAllowedError')
      }),
  )
  await click('Start camera session')
  await p.getByText(/Camera unavailable/).waitFor()
  await click('Stop immediately')
  await button('Home')
  if (process.env.SIGNUP) {
    await button('Player profile')
    await click('Account & Subscription')
    await click('Delete account')
    await input('Type DELETE', 'DELETE')
    await click('Permanently delete')
    await see('Email')
    if (process.env.ADMIN_KEY) {
      await p.goto(url + '/admin')
      await input('Admin key', process.env.ADMIN_KEY)
      await click('Load dashboard')
      await see('Audit trail')
    }
  }
  assert.deepEqual(errors, [])
  console.log('Browser workflow passed')
} catch (e) {
  console.log((await p.locator('body').innerText()).slice(-1100))
  throw e
} finally {
  await browser.close()
}
