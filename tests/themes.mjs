// Browser-only fixtures simulate new official snapshots without altering stored ranks.
import { chromium } from 'playwright-core'
import assert from 'node:assert/strict'
import { accents, cyan } from '../apps/mobile/theme.ts'
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM ?? '/usr/bin/chromium',
  args: ['--no-sandbox'],
})
try {
  const page = await browser.newPage({ viewport: { width: 430, height: 900 }, reducedMotion: 'reduce' })
  let rank = 'E'
  await page.route('**/api/state', async (route) => {
    const response = await route.fetch()
    const state = await response.json()
    assert.ok(state.demo && state.history.length, 'Use a fresh DEMO=1 server')
    state.history[0].rank = rank
    await route.fulfill({ response, json: state })
  })
  await page.goto(process.env.BASE ?? 'http://localhost:3410')
  for (const [letter, accent] of Object.entries(accents)) {
    rank = letter
    if (letter !== 'E') await page.reload()
    const home = page.getByRole('button', { name: 'Home', exact: true })
    await home.waitFor()
    const color = await home
      .locator('svg')
      .last()
      .evaluate((el) => getComputedStyle(el).stroke)
    const expected = await page.evaluate((hex) => {
      const mark = document.createElement('span')
      mark.style.color = hex
      return mark.style.color
    }, cyan)
    assert.equal(color, expected)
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
    await page.getByRole('button', { name: 'Got it' }).click()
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
      const quest = page.getByRole('button', { name: 'Train Push-up', exact: true })
      assert.equal(await quest.locator('..').evaluate((el) => getComputedStyle(el).borderRadius), '12px')
      await page.setViewportSize({ width: 320, height: 844 })
      await page.getByRole('button', { name: 'Weekly boss', exact: true }).click()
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
      await page.getByRole('button', { name: 'E', exact: true }).click()
      await page.getByRole('button', { name: 'Player VoidHunter', exact: true }).click()
      await page.getByText('Knowledge', { exact: true }).waitFor()
      assert.equal(
        await rankings
          .locator('svg')
          .last()
          .evaluate((el) => getComputedStyle(el).stroke),
        expected,
      )
      await page.screenshot({ path: '.dev/theme-fixture.png' })
    }
    console.log(letter, accent, 'passed')
  }
} finally {
  await browser.close()
}
