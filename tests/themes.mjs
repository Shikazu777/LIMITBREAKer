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
    const home = page.getByRole('button', { name: 'HOME', exact: true })
    await home.waitFor()
    const color = await home.evaluate((el) => getComputedStyle(el).borderTopColor)
    const expected = await page.evaluate((hex) => {
      const mark = document.createElement('span')
      mark.style.color = hex
      return mark.style.color
    }, accent)
    assert.equal(color, expected)
    if (letter === 'A') {
      const rankings = page.getByRole('button', { name: 'STATS', exact: true })
      await rankings.click()
      await page.getByRole('button', { name: 'GLOBAL RANK', exact: true }).click()
      await page.getByText('No ranked players yet', { exact: true }).waitFor()
      await page.getByRole('button', { name: 'E', exact: true }).click()
      await page.getByRole('button', { name: 'Player VoidHunter', exact: true }).click()
      await page.getByText('Knowledge', { exact: true }).waitFor()
      assert.equal(await rankings.evaluate((el) => getComputedStyle(el).borderTopColor), expected)
      await page.screenshot({ path: '.dev/theme-fixture.png' })
    }
    console.log(letter, accent, 'passed')
  }
} finally {
  await browser.close()
}
