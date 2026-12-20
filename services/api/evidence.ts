import { intervalAccepted } from '../../packages/walking.ts'
import { createHash, randomUUID } from 'node:crypto'
import { life, plan, type Player } from '../../packages/rules.ts'
import { exercises } from '../../packages/pose.ts'
import { canTrain } from '../../packages/practice.ts'
import { guard, type Store } from './store.ts'
export function issueTicket(s: Store, id: string, p: Player, b: Record<string, any>, now: number) {
  const { n, active } = life(p, now),
    d = p.days.find((x) => x.n === n),
    t = plan(p, n)
  const walk = b.exercise === 'Walking'
  guard(active && (walk || exercises.includes(b.exercise)))
  guard(canTrain(t.rest, d), 'Recovery day or session limit reached.')
  const raid = d?.raid
  const scope = b.scope ?? 'Training'
  if (raid?.status === 'Active') {
    guard(
      scope === 'Boss' && raid.next <= now && raid.stages[raid.stage].exercise === b.exercise,
      'Finish recovery or stop the battle.',
    )
  } else if (scope !== 'Training') {
    const q = d?.opportunities?.find((q) => q.key === scope)
    guard(
      q && q.exercise === b.exercise && q.status === 'Allocated' && q.start <= now && now < q.end,
      'Quest unavailable.',
    )
  }
  if (walk) guard(scope !== 'Training')
  const ticket = randomUUID()
  s.run('UPDATE tickets SET used=1 WHERE uid=? AND used=0', id)
  s.run('INSERT INTO tickets(id,uid,at,exercise,day) VALUES(?,?,?,?,?)', ticket, id, now, b.exercise, n)
  s.run('INSERT INTO scopes VALUES(?,?)', ticket, scope)
  return { ticket }
}
export function unique(s: Store, id: string, kind: string, payload: unknown, at: number) {
  const hash = createHash('sha256').update(JSON.stringify(payload)).digest('hex')
  guard(
    s.run('INSERT OR IGNORE INTO evidence VALUES(?,?,?,?)', id, kind, hash, at).changes,
    'Repeated evidence. Start a new recording.',
  )
}
// Locations never leave the phone. Require plausible speed, cadence and stride together.
export function checkWalk(samples: unknown, elapsed: number) {
  guard(
    Array.isArray(samples) && samples.length >= 3 && samples.length <= 1500,
    'Collect at least three GPS intervals.',
  )
  let metres = 0,
    steps = 0,
    seconds = 0,
    end = 0
  for (const sample of samples) {
    guard(Array.isArray(sample) && sample.length === 5 && sample.every(Number.isFinite))
    const [t, dt, m, count, accuracy] = sample
    guard(t <= elapsed + 1000 && t - dt >= end - 10 && dt > 0 && Number.isInteger(count))
    end = t
    const sec = dt / 1000
    if (!intervalAccepted(sample)) continue
    metres += m
    steps += count
    seconds += sec
  }
  guard(
    seconds >= 15 && steps >= 10,
    'Walking evidence insufficient. Check motion access and GPS signal.',
  )
  return { metres: Math.floor(metres), steps, seconds: Math.round(seconds) }
}
