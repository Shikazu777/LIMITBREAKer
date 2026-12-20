// Browser-only fixtures simulate new official snapshots without altering stored ranks.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { accents } from '../apps/mobile/theme.ts'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 430, height: 900 }, reducedMotion: 'reduce' })
  page.setDefaultTimeout(6000)
  let rank = undefined
  const expected = 'rgb(53, 185, 243)'
  await page.route('**/api/state', async (route) => {
    const response = await route.fetch()
    const state = await response.json()
    assert.ok(state.demo && state.history.length, 'Use a fresh DEMO=1 server')
    if (rank) state.history[0].rank = rank
    else state.history = []
    await route.fulfill({ response, json: state })
  })
  await page.goto(process.env.BASE ?? 'http://localhost:3410')
  const home = page.getByRole('button', { name: 'Home', exact: true })
  const iconColor = () =>
    home
      .locator('svg')
      .last()
      .evaluate((el) => getComputedStyle(el).stroke)
  assert.equal(await iconColor(), expected, 'Unplaced players start in cyan')
  for (const [letter, accent] of Object.entries(accents)) {
    rank = letter
    await page.reload()
    assert.equal(await iconColor(), expected, letter + ' navigation')
    const progress = page.getByRole('progressbar').first().locator(':scope > div').first()
    assert.equal(
      await progress.evaluate((el) => getComputedStyle(el).backgroundColor),
      expected,
      letter + ' progress',
    )
    await page.getByRole('button', { name: 'Rank tiers' }).click()
    const current = page.getByText('Current', { exact: true })
    await current.waitFor()
    assert.ok((await current.locator('../..').innerText()).includes(letter + '-Class'))
    assert.equal(
      (
        await page
          .locator('#metal' + letter + ' stop')
          .nth(1)
          .getAttribute('stop-color')
      ).toLowerCase(),
      accent.toLowerCase(),
    )
    const confirm = page.getByRole('button', { name: 'Got it' })
    assert.equal(
      await confirm.evaluate((el) => getComputedStyle(el).backgroundColor),
      expected,
      letter + ' action',
    )
    await confirm.click()
    if (letter === 'SSS') {
      assert.deepEqual(
        await page.evaluate(async () => {
          await document.fonts.ready
          return [...document.fonts]
            .filter((f) => f.status === 'loaded')
            .map((f) => f.family)
            .sort()
        }),
        ['InterBold', 'InterItalic', 'InterMedium', 'InterRegular', 'InterSemiBold'],
      )
      await page.setViewportSize({ width: 320, height: 844 })
      await page.getByText('Boss', { exact: true }).click()
      const title = page.getByText('Weekly Boss', { exact: true })
      await title.waitFor()
      assert.ok(
        await title.evaluate((el) => el.clientHeight <= parseFloat(getComputedStyle(el).lineHeight) + 1),
        'Keep the window heading on one line at 320px',
      )
    }
    if (letter === 'A') {
      const rankings = page.getByRole('button', { name: 'Stats', exact: true })
      await rankings.click()
      await page.getByRole('button', { name: 'Leaderboard', exact: true }).click()
      await page.getByText('No ranked players yet', { exact: true }).waitFor()
      await page.getByRole('button', { name: 'Full leaderboard' }).click()
      await page.getByRole('button', { name: 'E class', exact: true }).click()
      await page.getByRole('button', { name: 'Player VoidHunter', exact: true }).click()
      await page.getByText('Recovery', { exact: true }).first().waitFor()
      assert.equal(
        await rankings
          .locator('svg')
          .last()
          .evaluate((el) => getComputedStyle(el).stroke),
        expected,
      )
      await page.screenshot({ path: '.dev/theme-fixture.png' })
    }
    console.log(letter, 'cyan UI and', accent, 'medal passed')
  }
} finally {
  await browser.close()
}
