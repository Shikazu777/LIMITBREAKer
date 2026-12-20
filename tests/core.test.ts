import { test } from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../services/api/store.ts'
import { create, play, view } from '../services/api/game.ts'
import { DAY, assess, life, plan, budget, tier, battle, cutoff, stats } from '../packages/rules.ts'
import { Counter, measure, measurePose, type Sample } from '../packages/pose.ts'
const now = Date.UTC(2026, 1, 1)
const player = () =>
  create(
    {
      age: 22,
      name: 'Hunter',
      mode: 'Balanced',
      path: 'Shadow',
      experience: 'New',
      zone: 'UTC',
      goal: 'Consistency',
      diet: 'Flexible',
      wake: 8,
      sleep: 21,
      quietStart: 10,
      quietEnd: 16,
    },
    now,
  )
function setup() {
  const s = database(':memory:')
  s.run("INSERT INTO users(id,email) VALUES('a','a@test.com')")
  return s
}
function frames(n: number) {
  const f: Sample[] = []
  for (let t = 0; t <= 3200; t += 100) f.push([t, 180, 180, 96])
  for (let i = 0; i < n; i++)
    for (const a of [130, 95, 90, 100, 130, 178, 180]) f.push([100 * f.length, a, 180, 96])
  return f
}
test('counter calibrates, ignores duplicates, counts extra reps and rejects gaps', () => {
  const c = new Counter('Squat')
  for (const f of frames(15)) {
    c.feed(f)
    c.feed(f)
  }
  assert.equal(c.count, 15)
  c.feed([15000, 90, 180, 15])
  c.feed([15100, 180, 180, 90])
  assert.equal(c.count, 15)
  assert.equal(measure([], 'Squat', 1, 1)[3], 0)
})
test('camera marker uses the joint on the same visible side as the counter', () => {
  const points = Array.from({ length: 33 }, () => ({ x: 0, y: 0, visibility: 0 }))
  for (const index of [12, 14, 16, 24, 26, 28])
    points[index] = { x: index / 33, y: 0.5, visibility: 0.95 }
  points[12].x = 0.1
  for (const [ex, joint] of [
    ['Push-up', 14],
    ['Plank', 24],
    ['Squat', 26],
  ] as const) {
    points[26].y = ex === 'Squat' ? 0.8 : 0.5
    const result = measurePose(points, ex, 100, 1)
    assert.equal(result.joint, joint)
    assert.equal(result.side, 1)
    assert.equal(result.sample[3], 95)
    assert.deepEqual(result.sample, measure(points, ex, 100, 1))
  }
})
test('hold pauses on poor tracking', () => {
  const c = new Counter('Plank')
  for (let t = 0; t <= 5000; t += 100) c.feed([t, 180, 180, 90])
  assert.equal(c.count, 2)
  c.feed([5100, 180, 110, 80])
  c.feed([6100, 180, 180, 95])
  assert.equal(c.count, 2)
})
test('server reconstructs verified sessions, rejects reuse and adapts slowly', () => {
  const p = player(),
    s = setup()
  for (let day = 1; day <= 3; day++) {
    const t = now + (day - 1) * DAY
    s.run("INSERT INTO tickets VALUES(?, 'a', ?, 'Squat', ?, 0)", String(day), t, day)
    const save = () =>
      play(
        s,
        'a',
        p,
        'finish',
        { ticket: String(day), frames: frames(15), exercise: 'Squat', effort: 'Easy', day },
        t + 15000,
      )
    save()
    assert.throws(save)
  }
  assert.equal(p.days[0].sessions[0].count, 15)
  assert.equal(plan(p, 4).targets.Squat, 5)
  assert.equal(plan(p, 8).targets.Squat, 6)
  assert.equal(stats(p).attributes[0], 10)
  assert.equal(assess(p, now, now + 8 * DAY).eligible, true)
})
test('trial, grace, expiry, paid boundaries and purge', () => {
  const p = player(),
    s = setup()
  assert.deepEqual(
    [0, 6, 7, 20, 21, 27, 28].map((i) => life(p, now + i * DAY).phase),
    [
      'OBSERVATION_ACTIVE',
      'OBSERVATION_ACTIVE',
      'PERSONALISED_TRIAL_ACTIVE',
      'PERSONALISED_TRIAL_ACTIVE',
      'TRIAL_EXPIRED_GRACE',
      'TRIAL_EXPIRED_GRACE',
      'PROFILE_EXPIRED',
    ],
  )
  s.run('UPDATE users SET state=?', JSON.stringify(p))
  s.tick(now + 28 * DAY)
  assert.equal(s.one('SELECT state FROM users').state, null)
  play(s, 'a', p, 'subscribe', {}, now + 21 * DAY)
  assert.equal(life(p, now + 201 * DAY).phase, 'SUBSCRIPTION_EXPIRED')
})
test('weekly recovery, fixed foe, victory and duplicate prevention', () => {
  const s = setup(),
    p = player(),
    before = [...p.foes[0]]
  for (let day = 1; day <= 7; day++) {
    for (const a of ['rest', 'quest'])
      play(s, 'a', p, a, { day, index: 7, review: 'Good' }, now + (day - 1) * DAY)
  }
  assert.equal(battle(p, 0).progress, 83)
  assert.deepEqual(p.foes[0], before)
  const win = (n: number) => play(s, 'a', p, 'battle', { week: 0 }, now + n * DAY)
  assert.throws(() => win(6))
  win(7)
  assert.throws(() => win(7))
  assert.equal(view(s, 'a', p, now + 7 * DAY).wallet.available, 9300)
  assert.throws(() => play(s, 'a', p, 'withdraw', {}, now))
})
test('allocates exactly 300000 paise and reconciles reservations and reversals', () => {
  const s = setup()
  for (let i = 1; i <= 180; i++) s.earn('a', 'season', 'd' + i, budget(i), now)
  for (let i = 0; i < 26; i++) s.earn('a', 'season', 'w' + i, budget(0, i), now)
  s.earn('a', 'season', 'final', 6000, now)
  const wallet = () => s.wallet('a', 'season')
  assert.equal(wallet().earned, 300000)
  assert.throws(() => s.earn('a', 'season', 'extra', 1, now))
  s.withdraw('a', now, false)
  assert.throws(() => s.withdraw('a', now, false))
  assert.equal(wallet().reserved, 300000)
  const id = wallet().payouts[0].id
  assert.throws(() => s.review(id, 'Paid', 'test', now))
  for (const step of ['Under review', 'Approved', 'Processing', 'Paid', 'Reversed'])
    s.tx(() => s.review(id, step, 'test', now))
  assert.equal(wallet().available, 300000)
  assert.throws(() => s.run('DELETE FROM ledger'))
  for (const table of ['audit', 'ledger']) {
    assert.throws(() => s.run('UPDATE ' + table + ' SET at=0'), /Immutable/)
    assert.throws(() => s.run('DELETE FROM ' + table), /Immutable/)
    assert.throws(
      () => s.run('INSERT OR REPLACE INTO ' + table + ' SELECT * FROM ' + table),
      /Immutable/,
    )
  }
})
test('13th UTC, eligibility, stable ties, idempotent publication and privacy', () => {
  const s = setup()
  const t = Date.UTC(2026, 1, 13)
  assert.equal(cutoff(t - 1, 1), t)
  assert.deepEqual([0, 250, 400, 550, 700, 850, 900, 950, 1000].map(tier), [
    'E',
    'D',
    'C',
    'B',
    'A',
    'S',
    'SS',
    'SSS',
    'SSS',
  ])
  const p = player()
  p.profile.public = true
  for (let n = 1; n <= 3; n++)
    p.days.push({
      n,
      at: now + n * DAY,
      water: 0,
      recovery: false,
      done: [0],
      meals: [],
      sessions: [
        {
          at: now + n * DAY,
          id: 'x',
          effort: 'Easy',
          exercise: 'Squat',
          duration: 8000,
          quality: 90,
          invalid: 0,
          count: 5,
          target: 5,
          verified: true,
        },
      ],
    })
  s.run('UPDATE users SET state=?', JSON.stringify(p))
  s.run("INSERT INTO users(id,email,state) VALUES('b','b@test.com',?)", JSON.stringify(p))
  s.tick(t)
  s.tick(t)
  assert.deepEqual(
    s.all('SELECT * FROM ranks ORDER BY position').map((r) => [r.uid, r.position, r.population]),
    [
      ['a', 1, 2],
      ['b', 2, 2],
    ],
  )
  play(s, 'a', p, 'privacy', { avatar: 0, public: false }, t)
  assert.equal(s.one('SELECT COUNT(*) n FROM ranks WHERE listed=1').n, 1)
  s.run("DELETE FROM users WHERE id='a'")
  assert.equal(s.all('SELECT * FROM ranks').length, 1)
})
test('safety overrides coaching and an active day switches to rest after pain', async () => {
  const { routeQuestion } = await import('../services/api/coach.ts')
  assert.equal((await routeQuestion('pain when doing reps', 'unused')).topic, 'Safety')
  assert.equal((await routeQuestion('meal ideas', '')).topic, 'Nutrition')
  const p = player(),
    s = setup()
  play(s, 'a', p, 'quest', { index: 7, review: 'Pain', day: 1 }, now)
  assert.ok(plan(p, 1).rest)
  assert.ok(plan(p, 2).rest)
  assert.throws(() =>
    play(s, 'a', p, 'manual', { exercise: 'Squat', effort: 'Hard', count: 8, day: 1 }, now),
  )
})
test('missed encounters require distinct later completed weeks', () => {
  const s = setup(),
    p = player()
  const win = (week: number, n: number) => play(s, 'a', p, 'battle', { week }, now + n * DAY)
  for (let day = 15; day <= 21; day++)
    for (const a of ['rest', 'quest'])
      play(s, 'a', p, a, { day, index: 7, review: 'Good' }, now + (day - 1) * DAY)
  assert.throws(() => win(0, 14))
  win(0, 21)
  win(2, 21)
  assert.throws(() => win(1, 21))
})
test('profile privacy, sample isolation and deterministic class positions', async () => {
  const { sample } = await import('../services/api/demo.ts')
  const s = database(':memory:')
  sample(s, now)
  s.tick(now)
  assert.equal(s.one("SELECT COUNT(*) AS n FROM ranks WHERE rank='E'").n, 5)
  assert.equal(s.one("SELECT position FROM ranks WHERE uid='demo'").position, 4)
})
test('duplicate or interrupted jobs retry transactionally', () => {
  const s = setup(),
    p = player()
  s.run('UPDATE users SET state=?', JSON.stringify(p))
  s.tick(now)
  const stamp = cutoff(now, 1)
  assert.throws(() =>
    s.tx(() => {
      s.run('INSERT INTO runs VALUES(?)', stamp)
      throw Error('interrupted')
    }),
  )
  s.tick(stamp)
  s.tick(stamp)
  assert.equal(s.all('SELECT * FROM runs').length, 2)
})

import { companion, readCompanion } from '../services/api/companion.ts'
import { themeFor } from '../apps/mobile/theme.ts'
test('themes use official ranks, with a muted default before assessment', () => {
  assert.deepEqual(
    [undefined, 'E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS'].map((x) => themeFor(x).accent),
    ['#479B65', '#479B65', '#39FF88', '#00E5DF', '#2979FF', '#AD46FF', '#FF652F', '#FF204E', '#FFD700'],
  )
})
test('learning checks are idempotent, never grant physical, quest, rank or ledger credit', () => {
  const p = player(),
    s = setup(),
    before = stats(p)
  const lesson = (answer: number) => play(s, 'a', p, 'lesson', { day: 1, index: 0, answer }, now)
  assert.throws(() => lesson(0))
  lesson(1)
  lesson(1)
  const after = view(s, 'a', p, now)
  assert.equal(after.stats.period, 5)
  assert.equal(after.stats.xp, 5)
  assert.deepEqual(after.stats.skills.slice(0, 7), before.skills.slice(0, 7))
  assert.equal(after.stats.skills[7].xp, 5)
  assert.equal(after.wallet.earned, 0)
  assert.equal(after.history.length, 0)
  assert.deepEqual(after.day.done, [])
})
test('manual history, adaptive rest and direct mobility evidence remain distinct', () => {
  const s = setup(),
    p = player()
  play(s, 'a', p, 'manual', { exercise: 'Squat', effort: 'Easy', count: 50, day: 1 }, now)
  const result = p.days[0].sessions[0].receipt!
  assert.equal(result.record, false)
  assert.equal(result.xp, 0)
  assert.deepEqual(result.gains, [])
  play(s, 'a', p, 'rest', { day: 1 }, now)
  assert.equal(stats(p).skills[6].xp, 10)
  assert.ok(
    stats(p)
      .skills.slice(0, 5)
      .every((v) => v.xp === 0),
  )
  play(s, 'a', p, 'quest', { day: 2, index: 3 }, now + DAY)
  play(s, 'a', p, 'rest', { day: 2 }, now + DAY)
  assert.equal(stats(p).skills[3].xp, 10)
})
test('verified receipts reconcile attribute gains, progress, score and daily limits', () => {
  const p = player(),
    s = setup()
  for (let i = 0; i < 2; i++) {
    const t = now + 30000 * i
    s.run("INSERT INTO tickets VALUES(?, 'a', ?, 'Squat',1,0)", String(i), t)
    play(
      s,
      'a',
      p,
      'finish',
      { ticket: String(i), frames: frames(15), exercise: 'Squat', day: 1, effort: 'Easy' },
      t + 15000,
    )
  }
  const [first, second] = p.days[0].sessions.map((x) => x.receipt!)
  assert.equal(first.xp, 25)
  assert.ok(first.record && first.verifiedQuest)
  assert.ok(first.scoreAfter > first.scoreBefore && first.after > first.before)
  assert.deepEqual(first.gains[0], {
    name: 'Strength',
    amount: 10,
    parts: [{ name: 'Knee-dominant movements', amount: 10 }],
  })
  assert.deepEqual(second.gains, [])
  assert.equal(second.xp, 10)
  assert.equal(second.record, false)
  assert.equal(stats(p).xp, 35)
  assert.equal(stats(p, now + 20000).skills[0].recent, 0)
  assert.equal(stats(p, now + 20000).period, 10)
  assert.ok(assess(p, now + 20000, now + 50000).score > 0)
})
const strict = { intensity: 'Strict', frequency: 'Regular' }
test('companion is opt-in, bounded, isolated from training and removed on deletion', () => {
  const s = setup(),
    p = player()
  const talk = (action: string, b = {}, t = now) => companion(s, 'a', view(s, 'a', p, t), action, b)
  assert.equal(talk('state').frequency, 'Off')
  assert.throws(() => talk('checkin'))
  assert.throws(() => talk('rival', { rival: 'unknown' }))
  const before = structuredClone(p)
  talk('companion', strict)
  for (let i = 1; i <= 7; i++) talk('checkin', {}, now + i)
  const memory = readCompanion(s, 'a').recent
  assert.equal(memory.length, 5)
  assert.equal(new Set(memory.map((m) => m.text)).size, 5)
  assert.equal(talk('rival', { rival: 'drive' }).recent.length, 0)
  assert.deepEqual(p, before)
  assert.deepEqual(talk('companion', { ...strict, frequency: 'Off' }).recent, [])
  s.run("DELETE FROM users WHERE id='a'")
  assert.equal(s.all('SELECT * FROM companions').length, 0)
})
test('pain overrides strict intensity and expired profiles clear companion history', () => {
  const s = setup(),
    p = player()
  companion(s, 'a', view(s, 'a', p, now), 'companion', strict)
  play(s, 'a', p, 'quest', { index: 7, review: 'Pain', day: 1 }, now + 1)
  const message = companion(s, 'a', view(s, 'a', p, now + 1), 'quest', { index: 7 }).recent[0].text
  assert.match(message, /Recovery comes first/)
  assert.doesNotMatch(message, /Hold the standard/)
  s.run('UPDATE users SET state=?', JSON.stringify(p))
  s.tick(now + 28 * DAY)
  assert.equal(s.all('SELECT * FROM companions').length, 0)
})

test('milestones use the verified result and do not repeat on refresh or replay', () => {
  const s = setup(),
    p = player()
  companion(s, 'a', view(s, 'a', p, now), 'companion', { ...strict, frequency: 'Milestones' })
  s.run("INSERT INTO tickets VALUES('one','a',?,'Squat',1,0)", now)
  play(
    s,
    'a',
    p,
    'finish',
    { day: 1, exercise: 'Squat', effort: 'Easy', ticket: 'one', frames: frames(7) },
    now + 13000,
  )
  const state = view(s, 'a', p, now + 13000)
  const first = companion(s, 'a', state, 'finish', {})
  assert.match(
    first.recent[0].text,
    /First verified session.+Personal record.+Target exceeded.+7\/5 reps.+Strength \+10/,
  )
  assert.deepEqual(companion(s, 'a', state, 'replay', {}), first)
  assert.deepEqual(companion(s, 'a', state, 'state', {}), first)
})
test('unwell and tired reviews suppress competitive messaging', () => {
  for (const review of ['Unwell', 'Tired']) {
    const s = setup(),
      p = player()
    play(s, 'a', p, 'quest', { day: 1, index: 7, review }, now)
    const state = view(s, 'a', p, now)
    const message = companion(s, 'a', state, 'companion', strict).recent[0]
    assert.match(message.text, /Recovery comes first/)
    if (review === 'Unwell') assert.ok(state.plan.rest && plan(p, 2).rest)
  }
})
test('local model topic selection accepts only a listed topic and safely falls back', async (t) => {
  const { selectTopic } = await import('../services/api/coach.ts')
  const topic = () => selectTopic('local', '{}', ['growth', 'consistency'], 'Pick a topic')
  const stub = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ response: '{"topic":"growth"}' }),
  )
  assert.equal(await topic(), 'growth')
  stub.mock.mockImplementation(async () => Response.json({ response: '{"topic":"unlisted"}' }))
  assert.equal(await topic(), undefined)
  stub.mock.mockImplementation(async () => {
    throw new Error('unavailable')
  })
  assert.equal(await topic(), undefined)
})

import { checkpoint, notify } from '../services/api/signals.ts'
import { readiness } from '../packages/scoring.ts'
import { comparison } from '../packages/characters.ts'
import { foods, scaleFood, mealInsights } from '../packages/nutrition.ts'

test('walk is a daily total, independent of CV, score and simulated transfers', () => {
  const p = player(),
    s = setup()
  const save = (metres: number) => play(s, 'a', p, 'walk', { day: 1, metres }, now)
  save(4200)
  const d = p.days[0]
  assert.equal(d.walkMetres, 4200)
  assert.deepEqual(d.done, [])
  for (const invalid of [-1, 0.5, 100001, NaN]) assert.throws(() => save(invalid))
  save(5000)
  save(6200)
  assert.equal(d.walkMetres, 6200)
  assert.deepEqual(d.done, [4])
  assert.equal(s.wallet('a', 'trial').earned, 0)
  assert.equal(assess(p, now, now + DAY).score, 0)
  play(s, 'a', p, 'rest', { day: 1 }, now)
  assert.throws(() => save(7000))
})
test('weekly factors cap daily practice and require both completion and readiness', () => {
  const p = player(),
    s = setup()
  play(s, 'a', p, 'manual', { day: 1, exercise: 'Squat', count: 25, effort: 'Easy' }, now)
  const d = p.days[0]
  d.done = [1, 5, 7]
  const missed = readiness([d], 1)
  assert.equal(missed.completion, 75)
  assert.equal(missed.ready, false)
  assert.equal(missed.breakdown[1].points, 0)
  d.sessions[0].verified = true
  d.done.push(0)
  const full = readiness([d], 1)
  assert.deepEqual(
    full.breakdown.map((x) => x.points),
    [65, 20, 15],
  )
  assert.equal(full.progress, 100)
  assert.ok(full.ready)
  d.done = [0, 5]
  assert.equal(readiness([d], 1).ready, false)
  d.sessions[0].verified = false
  d.recovery = true
  assert.equal(readiness([d], 1).breakdown[1].points, 20)
})
test('five published components reconcile to the assessment and rival compares verified days only', () => {
  const p = player(),
    s = setup()
  for (let day = 1; day <= 3; day++) {
    const at = now + (day - 1) * DAY
    play(s, 'a', p, 'manual', { day, exercise: 'Squat', count: 88, effort: 'Easy' }, at)
    if (day !== 2)
      for (const reps of [10 + day, 5]) {
        const id = day + '-' + reps
        s.run("INSERT INTO tickets VALUES(?, 'a', ?, 'Squat', ?, 0)", id, at, day)
        play(
          s,
          'a',
          p,
          'finish',
          { day, exercise: 'Squat', ticket: id, frames: frames(reps), effort: 'Easy' },
          at + 15000,
        )
      }
  }
  const { previous, latest } = comparison(p.days, 'Squat')
  assert.deepEqual([previous?.count, latest?.count], [11, 13])
  assert.equal(comparison(p.days, 'Push-up').latest, undefined)
  const result = assess(p, now, now + 7 * DAY)
  assert.deepEqual(
    result.breakdown.map((x) => x.max),
    [300, 250, 200, 150, 100],
  )
  assert.equal(
    result.breakdown.reduce((a, b) => a + b.points, 0),
    result.score,
  )
  assert.ok(result.score > 0 && result.score <= 1000)
})
test('private alerts are bounded, replay-safe and do not modify game rewards', () => {
  const p = player(),
    s = setup()
  const brief = (n: number, action: string) =>
    notify(view(s, 'a', p, now + (n - 1) * DAY), action, checkpoint(p, n))
  brief(1, 'state')
  brief(1, 'state')
  brief(2, 'replay')
  assert.equal(p.signals?.length, 1)
  for (let n = 2; n <= 21; n++) brief(n, 'state')
  assert.equal(p.signals?.length, 16)
  assert.equal(new Set(p.signals?.map((x) => x.key)).size, 16)
  assert.ok(p.signals?.every((x) => !x.read))
  brief(21, 'read')
  assert.ok(p.signals?.every((x) => x.read))
  assert.equal(stats(p).xp, 0)
  assert.equal(s.wallet('a', 'trial').earned, 0)
})
test('legacy presets become unselected while private preferences survive migration', () => {
  const s = setup()
  s.run(
    "INSERT INTO companions VALUES('a',?)",
    JSON.stringify({ ...strict, character: 2, recent: [{ text: 'old' }] }),
  )
  const current = readCompanion(s, 'a')
  assert.deepEqual(current, { ...strict, rival: null, recent: [] })
  assert.deepEqual(JSON.parse(s.one("SELECT settings FROM companions WHERE uid='a'").settings), current)
})

test('all five pathways have distinct 3-day rotations and regular target emphasis', () => {
  const rotations = ['Shadow', 'Warrior', 'Endurance', 'Assassin', 'Combat'].map((path) => {
    const p = player()
    p.profile.path = path
    p.profile.experience = 'Regular'
    return [1, 2, 3].map((day) => plan(p, day).exercise).join(',')
  })
  assert.equal(new Set(rotations).size, 5)
  const warrior = player()
  warrior.profile.path = 'Warrior'
  warrior.profile.experience = 'Regular'
  assert.equal(plan(warrior, 1).targets['Push-up'], 6)
  const endurance = player()
  endurance.profile.path = 'Endurance'
  endurance.profile.experience = 'Regular'
  assert.equal(plan(endurance, 1).targets.Plank, 17)
})

test('nutrition catalog scales household portions and separates observation from post-observation insights', () => {
  const dal = foods.find((f) => f.name === 'Dal')!
  assert.deepEqual(scaleFood(dal, 150), { kcal: 174, protein: 14, carbs: 30, fat: 2 })
  const s = setup(),
    p = player()
  play(
    s,
    'a',
    p,
    'meal',
    { day: 1, name: 'Khichdi', portion: '220', kcal: 268, protein: 9, carbs: 46, fat: 4 },
    now,
  )
  assert.equal(p.days[0].meals[0].carbs, 46)
  const goals = { kcal: 2200, protein: 140, carbs: 260, fat: 75 }
  const setGoals = (values: object) => play(s, 'a', p, 'nutritionGoals', { day: 1, ...values }, now)
  setGoals(goals)
  assert.deepEqual(p.profile.nutritionGoals, goals)
  assert.throws(() => setGoals({ ...goals, carbs: 0 }))
  setGoals({ clear: true })
  assert.equal(p.profile.nutritionGoals, undefined)
  assert.equal(mealInsights(p.days, 1, null).observing, true)
  assert.match(mealInsights(p.days, 1, null).suggestion, /Observation week/)
  assert.equal(mealInsights(p.days, 8, null).observing, false)
  assert.match(mealInsights(p.days, 8, null).suggestion, /Pair everyday staples/)
})

test('weekly boss ready signal fires once when readiness and completion cross 75%', () => {
  const s = setup(),
    p = player()
  for (let day = 1; day <= 7; day++) {
    const at = now + (day - 1) * DAY
    const before = checkpoint(p, day)
    play(s, 'a', p, 'rest', { day }, at)
    play(s, 'a', p, 'quest', { day, index: 7, review: 'Good' }, at)
    notify(view(s, 'a', p, at), 'quest', before)
  }
  const readySignals = (p.signals ?? []).filter((x) => x.title === 'Weekly boss ready')
  assert.equal(readySignals.length, 1)
  assert.equal(readySignals[0].route, 'Story')
})

test('encounter countdown follows local midnight over the spring DST change', () => {
  const s = setup(),
    p = player()
  p.start = Date.parse('2026-03-02T05:00:00Z')
  p.profile.zone = 'America/New_York'
  const result = view(s, 'a', p, p.start)
  assert.equal(result.battles[0].remainingHours, 167)
  assert.equal(result.stats.combatPower, 10 * result.stats.skills.reduce((n, v) => n + v.level, 0))
  assert.equal(view(s, 'a', p, p.start + 167 * 3600000).battles[0].remainingHours, 0)
})
test('guided logs respect pain and leave verified progression unchanged', () => {
  const p = player(),
    s = setup()
  const initial = stats(p)
  play(s, 'a', p, 'practice', { day: 1, exercise: 'Bird dog', count: 4, effort: 'Pain' }, now)
  assert.equal(stats(p).xp, initial.xp)
  assert.deepEqual(stats(p).skills, initial.skills)
  assert.equal(p.days[0].sessions.length, 0)
  assert.equal(plan(p, 1).rest, true)
  assert.equal(plan(p, 2).rest, true)
  assert.throws(
    () => play(s, 'a', p, 'practice', { day: 1, exercise: 'Bird dog', count: 4, effort: 'Easy' }, now),
    /Recovery/,
  )
})
