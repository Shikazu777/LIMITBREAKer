import {
  calendar,
  DAY,
  life,
  plan,
  sessions,
  type Player,
  type Day,
  type Session,
} from '../../packages/rules.ts'
import { instant, type Raid } from '../../packages/quests.ts'
import { amounts } from './quests.ts'
import { guard, type Store } from './store.ts'
import type { Exercise } from '../../packages/pose.ts'
export function challenge(p: Player, now: number) {
  const { n, active } = life(p, now),
    week = Math.min(p.paid === null ? 2 : 25, Math.floor((n - 1) / 7))
  const day = calendar(now, p.profile.zone),
    weekday = new Date(day * DAY).getUTCDay()
  const sunday = weekday === 0
  const d = p.days.find((d) => d.n === n),
    t = plan(p, n),
    recent = sessions([...p.trialDays, ...p.days]).slice(-12)
  const consistency = new Set(
    recent.filter((r) => now - r.at < 7 * DAY).map((r) => calendar(r.at, p.profile.zone)),
  ).size
  const capability =
    recent.reduce((a, r) => a + (Math.min(1, r.count / r.target) * r.quality) / 100, 0) /
    Math.max(1, recent.length)
  const strength = new Set(
    recent.filter((x) => x.exercise !== 'Plank' && x.count >= x.target).map((x) => x.exercise),
  ).size
  const endurance = recent.some((x) => x.exercise === 'Plank' && x.count >= x.target)
  const readiness = t.rest
    ? 0
    : Math.max(
        0,
        Math.min(
          100,
          Math.round(
            capability * 40 +
              Math.min(5, consistency) * 6 +
              strength * 7 +
              (endurance ? 10 : 0) +
              Math.min(6, p.wins.length * 2) -
              week * 0.6 -
              (t.light ? 20 : 0),
          ),
        ),
      )
  const rest = t.light || p.profile.experience === 'New' ? 90 : 60
  const sequence: Exercise[] = ['Squat', 'Push-up', 'Plank', 'Squat', 'Push-up', 'Plank']
  const stages = sequence.map((exercise) => ({
    exercise,
    target: Math.max(1, Math.ceil(t.targets[exercise] * (t.light ? 0.3 : readiness >= 70 ? 0.6 : 0.45))),
  }))
  const eligible =
    active &&
    sunday &&
    !p.wins.includes(week) &&
    !t.rest &&
    !d?.raid &&
    (d?.sessions.length ?? 0) <= 2 &&
    !d?.sessions.some((x) => x.effort === 'Hard') &&
    (p.profile.assessment?.minutes ?? 25) >= 15
  return {
    eligible,
    sunday,
    until: instant(day + (sunday ? 1 : 7 - weekday), 0, p.profile.zone),
    readiness,
    week,
    rest,
    stages,
    amount: amounts.Boss,
  }
}
export function startRaid(p: Player, d: Day, now: number) {
  const { eligible, week, rest, stages } = challenge(p, now)
  guard(eligible, 'This encounter is unavailable or your recovery limit applies.')
  d.raid = { started: now, next: now + 60000, week, stages, stage: 0, status: 'Active', rest }
}
export function advance(s: Store, id: string, p: Player, raid: Raid, r: Session) {
  const stage = raid.stages[raid.stage]
  guard(raid.status === 'Active' && stage.exercise === r.exercise && raid.next <= r.at, 'Invalid stage.')
  if (!r.verified || r.count < stage.target || r.effort === 'Pain') {
    raid.status = 'Failed'
    return
  }
  raid.stage++
  if (raid.stage === raid.stages.length) {
    raid.status = 'Won'
    guard(!p.wins.includes(raid.week))
    p.wins.push(raid.week)
    const program = p.paid === null ? 'trial' : 'season'
    if (amounts.Boss) s.earn(id, program, 'Week ' + (raid.week + 1), amounts.Boss, r.at)
    if (p.wins.length === 26) s.earn(id, program, 'Campaign', 6000, r.at)
  } else if (r.effort === 'Hard') raid.status = 'Stopped'
  else raid.next = r.at + raid.rest * 1000
}
