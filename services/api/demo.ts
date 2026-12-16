import { create } from './game.ts'
import type { Store } from './store.ts'
import { DAY, cutoff } from '../../packages/rules.ts'
// Deterministic fixtures. Only called before publication in the isolated sample database.
export function sample(s: Store, now: number) {
  if (s.one('SELECT id FROM users LIMIT 1')) return
  const start = cutoff(now, -1)
  s.tx(() => {
    for (const [i, name] of ['VoidHunter', 'FastResolve', 'Kaizen', 'Hunter', 'IronMind'].entries()) {
      const id = i === 3 ? 'demo' : 'sample-' + i
      const p = create(
        {
          age: 22,
          name,
          mode: 'Balanced',
          path: 'Shadow',
          experience: 'Regular',
          zone: 'Asia/Kolkata',
          goal: 'Consistency',
          diet: 'Flexible',
          wake: 8,
          sleep: 21,
          quietStart: 10,
          quietEnd: 16,
        },
        start,
      )
      p.profile.public = true
      p.profile.share = true
      p.profile.avatar = i % 2
      p.paid = now
      for (let n = 1; n <= 7 - i; n++) {
        const at = start + n * DAY
        p.trialDays.push({
          n,
          at,
          water: 0,
          meals: [],
          recovery: false,
          done: [5, 7],
          sessions: [
            {
              id: id + n,
              exercise: 'Squat',
              count: 2,
              target: 7,
              verified: true,
              effort: 'Steady',
              quality: 90,
              duration: 7500,
              invalid: 0,
              at,
            },
          ],
        })
      }
      s.run(
        'INSERT INTO users(id,email,verified,state,handle) VALUES(?,?,1,?,?)',
        id,
        id + '@example.invalid',
        JSON.stringify(p),
        name.toLowerCase(),
      )
    }
  })
}
