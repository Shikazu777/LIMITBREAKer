import { test } from 'node:test'
import assert from 'node:assert/strict'
import { database } from '../services/api/store.ts'
import { create, play, view } from '../services/api/game.ts'
import { DAY, assess, life, plan, budget, tier, battle, cutoff, stats } from '../packages/rules.ts'
import { Counter, measure, type Sample } from '../packages/pose.ts'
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
  assert.equal(battle(p, 0).progress, 75)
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
