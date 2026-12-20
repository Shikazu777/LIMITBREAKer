import test from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../services/api/store.ts'
import { play, create, view } from '../services/api/game.ts'
import { issueTicket, checkWalk } from '../services/api/evidence.ts'
import { initialAssessment } from '../packages/programme.ts'
import { calendar, DAY, plan } from '../packages/rules.ts'
import { HOUR, instant } from '../packages/quests.ts'
import { amounts, reconcile } from '../services/api/quests.ts'
import { library } from '../packages/library.ts'
import { recognize } from '../services/api/vision.ts'
const monday = Date.UTC(2026, 1, 2, 7),
  sunday = monday + 6 * DAY
function fixture(at = monday) {
  const s = database(':memory:')
  s.run("INSERT INTO users(id,email) VALUES('a','a@test.com')")
  const p = create(
    {
      name: 'Test',
      age: 30,
      path: 'Warrior',
      mode: 'Balanced',
      experience: 'New',
      goal: 'General fitness',
      diet: 'Flexible',
      wake: 7,
      sleep: 22,
      quietStart: 9,
      quietEnd: 17,
      zone: 'UTC',
      assessment: initialAssessment,
    },
    at,
  )
  reconcile(p, at)
  return { s, p }
}
function reps(count: number, seed = 0, hold = false) {
  const frames: number[][] = []
  for (let i = 0; i < 33 + (hold ? count * 10 : 0); i++) frames.push([i * 100, 180, 180, 95 - seed])
  if (!hold)
    for (let i = 0; i < count; i++)
      for (const a of [130, 95, 90, 100, 130, 178, 180])
        frames.push([frames.length * 100, a, 180, 95 - seed])
  return frames
}
test('programme and local schedule persist across serialisation, quiet hours and DST', () => {
  const { p } = fixture()
  assert.ok(library.length >= 80)
  assert.equal(p.profile.method, 'Low impact')
  assert.ok(p.profile.nutritionGoals!.kcal > 0)
  const q = p.days[0].opportunities!.find((q) => q.kind === 'Hourly')!
  assert.equal(q.start, monday + HOUR)
  const restored = JSON.parse(JSON.stringify(p))
  reconcile(restored, q.end)
  assert.equal(restored.days[0].opportunities[0].status, 'Missed')
  reconcile(restored, monday + 3 * DAY)
  assert.equal(restored.days.length, 4)
  assert.equal(restored.days[2].opportunities.length, 1)
  const zone = 'America/New_York',
    day = calendar(Date.UTC(2026, 2, 8, 16), zone)
  assert.equal(instant(day + 1, 0, zone) - instant(day, 0, zone), 23 * HOUR)
  assert.equal(instant(day, 2, zone), instant(day, 3, zone))
})
test('an expired scoped ticket cannot collect the hourly reward or daily credit', () => {
  const { s, p } = fixture()
  const q = p.days[0].opportunities![0]
  const { ticket } = issueTicket(s, 'a', p, { scope: q.key, exercise: q.exercise }, q.end - 15000)
  play(
    s,
    'a',
    p,
    'finish',
    { day: 1, ticket, exercise: q.exercise, frames: reps(q.target), effort: 'Steady' },
    q.end,
  )
  assert.equal(q.status, 'Missed')
  assert.equal(s.wallet('a', 'trial').earned, 0)
  assert.deepEqual(p.days[0].done, [])
})
test('one-hour rest skips only that window and necessary rest cannot complete movement', () => {
  const { s, p } = fixture()
  play(s, 'a', p, 'rest', { day: 1, scope: 'Hour' }, monday + HOUR)
  assert.equal(p.days[0].opportunities![0].status, 'Skipped')
  assert.equal(plan(p, 1).rest, false)
  play(s, 'a', p, 'rest', { day: 1, scope: 'Medical' }, monday + 2 * HOUR)
  assert.equal(plan(p, 2).rest, true)
  assert.deepEqual(p.days[0].done, [])
  assert.equal(s.wallet('a', 'trial').earned, 0)
})
test('walk intervals reject vehicles, overlapping time and lack of steps', () => {
  const walk = [1, 2, 3].map((i) => [i * 6000, 6000, 7, 10, 8])
  assert.equal(checkWalk(walk, 18000).metres, 21)
  for (const j of [0, 2, 3, 4])
    assert.throws(() =>
      checkWalk(
        walk.map((x) => {
          x[j] = j === 3 ? 0 : 200
          return x
        }),
        18000,
      ),
    )
  const { s, p } = fixture(),
    q = p.days[0].opportunities!.find((q) => q.kind === 'Walk')!
  const { ticket } = issueTicket(s, 'a', p, { exercise: 'Walking', scope: q.key }, monday)
  const samples = Array.from({ length: 250 }, (_, i) => [(i + 1) * 6000, 6000, 7, 10, 8])
  const finish = () => play(s, 'a', p, 'verifyWalk', { day: 1, ticket, samples }, monday + 1800000)
  finish()
  assert.throws(finish)
  assert.equal(q.status, 'Earned')
  assert.equal(s.wallet('a', 'trial').earned, amounts.Walk)
})
test('uncertain local vision and corrections cannot generate another reward', async (t) => {
  const old = process.env.OLLAMA_VISION_MODEL
  process.env.OLLAMA_VISION_MODEL = 'test'
  t.after(() => {
    if (old) process.env.OLLAMA_VISION_MODEL = old
    else delete process.env.OLLAMA_VISION_MODEL
  })
  t.mock.method(globalThis, 'fetch', async () =>
    Response.json({
      response: JSON.stringify({ items: [{ name: 'Rice', grams: 120, confidence: 0.4 }] }),
    }),
  )
  assert.equal((await recognize('/9j/' + 'a'.repeat(600))).verified, false)
  const { s, p } = fixture()
  for (const [i, verified] of [0, 1, 1].entries()) {
    const capture = 'photo' + i
    s.run("INSERT INTO captures VALUES(?,'a',?,?,?,'[]')", capture, monday, capture, verified)
    const submit = () =>
      play(
        s,
        'a',
        p,
        'plate',
        { day: 1, capture, type: 'Lunch', items: [{ name: 'Rice', grams: 100 }] },
        monday,
      )
    submit()
    assert.throws(submit)
    assert.equal(s.wallet('a', 'trial').earned, verified * amounts.Meal)
  }
  assert.equal(p.days[0].meals.length, 3)
})
test('Sunday only, warmup, six scoped stages, one win, replay rejected', () => {
  const { s, p } = fixture()
  assert.throws(() => play(s, 'a', p, 'beginRaid', { day: 1 }, monday))
  play(s, 'a', p, 'beginRaid', { day: 7 }, sunday)
  const raid = p.days.at(-1)!.raid!
  assert.throws(() => issueTicket(s, 'a', p, { scope: 'Boss', exercise: 'Squat' }, sunday))
  for (const [i, { exercise, target }] of raid.stages.entries()) {
    const at = raid.next
    const { ticket } = issueTicket(s, 'a', p, { scope: 'Boss', exercise }, at)
    const finish = () =>
      play(
        s,
        'a',
        p,
        'finish',
        { day: 7, ticket, exercise, effort: 'Steady', frames: reps(target, i, exercise === 'Plank') },
        at + 20000,
      )
    finish()
    assert.throws(finish)
    assert.equal(raid.stage, i + 1)
    assert.equal(s.wallet('a', 'trial').earned, i === 5 ? amounts.Boss : 0)
  }
  assert.deepEqual(p.wins, [0])
  assert.equal(raid.status, 'Won')
  assert.throws(() => play(s, 'a', p, 'beginRaid', { day: 7 }, sunday + HOUR))
  assert.equal(view(s, 'a', p, sunday + HOUR).challenge.eligible, false)
})
test('hourly verification credits once, late rest never removes vested credit', () => {
  const { s, p } = fixture(),
    q = p.days[0].opportunities![0]
  const { ticket } = issueTicket(s, 'a', p, { scope: q.key, exercise: q.exercise }, q.start)
  const body = { day: 1, ticket, exercise: q.exercise, effort: 'Steady', frames: reps(q.target) }
  play(s, 'a', p, 'finish', body, q.start + 20000)
  assert.equal(q.status, 'Earned')
  assert.throws(() => issueTicket(s, 'a', p, { scope: q.key, exercise: q.exercise }, q.start + 30000))
  const next = issueTicket(s, 'a', p, { exercise: q.exercise }, q.start + 30000)
  assert.throws(() => play(s, 'a', p, 'finish', { ...body, ...next }, q.start + 60000), /Repeated/)
  play(s, 'a', p, 'rest', { day: 1, scope: 'Today' }, q.start + 60000)
  assert.equal(s.wallet('a', 'trial').earned, amounts.Hourly)
})
test('rival limits, warnings, rotation, and custom muscle validation', () => {
  const { p, s } = fixture()
  const act = (id: string, confirm = false) =>
    play(s, 'a', p, 'activate', { day: 1, id, confirm }, monday)
  act('drive')
  assert.throws(() => act('press', true))
  assert.throws(() => act('brace'))
  act('brace', true)
  assert.throws(() => act('balance', true))
  assert.equal(plan(p, 2).rival?.id, 'brace')
  play(s, 'a', p, 'deactivate', { day: 1, id: 'drive' }, monday)
  const custom = (secondary: string[]) =>
    play(
      s,
      'a',
      p,
      'createRival',
      {
        day: 1,
        name: 'Atlas',
        bio: 'Runner',
        archetype: 'Runner',
        philosophy: 'Steady',
        personality: 'Focused',
        method: p.profile.method,
        preferred: 'Squat',
        difficulty: 'Foundation',
        primary: ['Quadriceps'],
        secondary,
      },
      monday,
    )
  assert.throws(() => custom(['Quadriceps']))
  custom(['Calves'])
  act(p.custom![0].id, true)
  assert.equal(plan(p, 2).rival?.exercise, 'Squat')
  play(s, 'a', p, 'deactivate', { day: 1, id: 'brace' }, monday)
  play(s, 'a', p, 'rest', { day: 1, scope: 'Medical' }, monday)
  assert.throws(() => act('drive', true))
})
import { schedule } from '../packages/reminders.ts'
test('device reminders respect quiet hours and close after rest', () => {
  const { p, s } = fixture(),
    d = p.days[0],
    profile = p.profile
  const scheduled = schedule(profile, d, monday, false, false)
  assert.ok(scheduled.some((x) => x.body.includes('opens')))
  assert.ok(scheduled.some((x) => x.body.includes('minutes left')))
  assert.ok(
    scheduled.every((x) => new Date(x.at).getUTCHours() < 9 || new Date(x.at).getUTCHours() >= 17),
  )
  play(s, 'a', p, 'rest', { day: 1, scope: 'Today' }, monday)
  assert.ok(schedule(profile, d, monday, false, true).every((x) => !x.body.includes('window')))
})
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
test('a reopened database retains the allocation, accepted evidence and balance', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'limitbreak-test-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const path = join(dir, 'restart.sqlite')
  const { p } = fixture(),
    q = p.days[0].opportunities![0]
  let s = database(path)
  s.run("INSERT INTO users(id,email) VALUES('a','a@test.com')")
  const { ticket } = issueTicket(s, 'a', p, { scope: q.key, exercise: q.exercise }, q.start)
  const body = { day: 1, ticket, exercise: q.exercise, effort: 'Steady', frames: reps(q.target) }
  s.tx(() => {
    play(s, 'a', p, 'finish', body, q.start + 20000)
    s.run("UPDATE users SET state=? WHERE id='a'", JSON.stringify(p))
  })
  s.db.close()
  s = database(path)
  const restored = JSON.parse(s.one("SELECT state FROM users WHERE id='a'").state)
  const state = view(s, 'a', restored, q.end)
  assert.deepEqual(
    state.day.opportunities![0].events?.map((x) => x.state),
    ['Allocated', 'Pending verification', 'Verified', 'Earned'],
  )
  assert.deepEqual(restored.profile, p.profile)
  assert.equal(state.wallet.earned, q.amount)
  assert.throws(() => play(s, 'a', restored, 'finish', body, q.start + 25000))
  assert.equal(s.wallet('a', 'trial').entries.length, 1)
  s.db.close()
})
test('assessment changes protect a newly unavailable time without rebuilding history', () => {
  const { s, p } = fixture(),
    d = p.days[0],
    original = d.assignment
  play(
    s,
    'a',
    p,
    'assessment',
    { ...p.profile, day: 1, assessment: { ...initialAssessment, preferred: 18, gear: ['Dumbbells'] } },
    monday,
  )
  reconcile(p, monday)
  assert.equal(d.opportunities?.[0].status, 'Recovery')
  assert.deepEqual(d.assignment, original)
  reconcile(p, monday + DAY)
  assert.equal(p.days[1].opportunities?.[0].start, monday + DAY + 11 * HOUR)
})
