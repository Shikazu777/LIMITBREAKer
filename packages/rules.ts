import type { Exercise } from './pose.ts'
export const DAY = 86400000,
  classes = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS']
export const pathways = ['Shadow', 'Warrior', 'Endurance', 'Assassin', 'Combat']
export const modes = ['Casual', 'Balanced', 'Dedicated', 'Hardcore']
export const tasks = [
  'Hourly Training',
  'Log Your Meals',
  'Drink Water',
  'Mobility',
  'Take a Walk',
  'Recovery',
  'Wind Down',
  'Daily Review',
]
export const arcs = [
  'The Awakening',
  'The Hunter Trials',
  'The Dungeon War',
  'The Fallen Kingdom',
  'The Ascension',
  'The Final War',
]
const foes = [
  'Self (Day 1)',
  'Hollow Bell',
  'Ash Walker',
  'The Gatekeeper',
  'Rook',
  'The Glass Stag',
  'Sable',
  'The Trial Keeper',
  'Cinder',
  'Silent Choir',
  'Maze Weaver',
  'Obsidian Guard',
  'Frost Veil',
  'The Still King',
  'Iron Echo',
  'The Last Regent',
  'Cloud Runner',
  'Dawn Splitter',
  'Pale Comet',
  'Apex',
  'The Watcher',
  'Night Tide',
  'The Rift',
  'The Empty Sun',
  'Infinity',
  'Self (Day 180)',
]
export type Profile = {
  name: string
  age: number
  path: string
  mode: string
  experience: string
  limited: boolean
  goal: string
  diet: string
  wake: number
  sleep: number
  quietStart: number
  quietEnd: number
  zone: string
  public: boolean
  share: boolean
  research: boolean
  avatar: number
}
export type Meal = {
  id: string
  name: string
  kcal: number
  protein: number
  portion: string
  at: number
}
export type Session = {
  id: string
  exercise: Exercise
  verified: boolean
  count: number
  target: number
  invalid: number
  quality: number
  effort: string
  at: number
  duration: number
}
export type Day = {
  n: number
  done: number[]
  meals: Meal[]
  water: number
  recovery: boolean
  sessions: Session[]
  at: number
  review?: string
}
export type Player = {
  profile: Profile
  start: number
  paid: number | null
  days: Day[]
  wins: number[]
  foes: Record<number, number[]>
  trialWins: number[]
  trialDays: Day[]
}
export function calendar(t: number, zone: string) {
  const d = new Intl.DateTimeFormat('sv-SE', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(t)
  return Date.parse(d) / DAY
}
export function life(p: Player, now: number) {
  const n = calendar(now, p.profile.zone) - calendar(p.paid ?? p.start, p.profile.zone) + 1
  const phase =
    p.paid !== null
      ? n <= 180
        ? 'SUBSCRIPTION_ACTIVE'
        : 'SUBSCRIPTION_EXPIRED'
      : n <= 7
        ? 'OBSERVATION_ACTIVE'
        : n <= 21
          ? 'PERSONALISED_TRIAL_ACTIVE'
          : n <= 28
            ? 'TRIAL_EXPIRED_GRACE'
            : 'PROFILE_EXPIRED'
  return { n, phase, active: phase.endsWith('_ACTIVE') }
}
export const sessions = (days: Day[]) => days.flatMap((d) => d.sessions).filter((s) => s.verified)
export function stats(p: Player) {
  const days = [...p.trialDays, ...p.days],
    base = p.profile.experience === 'Regular' ? 10 : 7
  const earned = (i: number) => days.filter((d) => d.done.includes(i)).length
  const trained = (ex: Exercise) =>
    days.filter((d) => sessions([d]).some((s) => s.exercise === ex && s.count >= s.target)).length
  const attributes = [
    base + trained('Push-up') + trained('Squat'),
    base + trained('Plank') + earned(4),
    base + earned(3),
    base + earned(7),
    base + earned(5),
  ]
  const xp =
    days.reduce(
      (v, d) =>
        v +
        10 * d.done.length +
        Math.min(
          25,
          sessions([d]).reduce((n, s) => n + s.count, 0),
        ),
      0,
    ) +
    500 * (p.wins.length + p.trialWins.length)
  return { attributes, xp, level: 1 + Math.floor(xp / 250) }
}
export function plan(p: Player, n: number) {
  const days = [...p.trialDays, ...p.days].filter((d) => p.trialDays.includes(d) || d.n < n)
  const last = days.at(-1)
  const today = p.days.find((d) => d.n === n)
  const rest =
    today?.review === 'Pain' ||
    today?.sessions.some((s) => s.effort === 'Pain') ||
    p.profile.limited ||
    n % 7 === 0 ||
    last?.review === 'Pain' ||
    last?.sessions.some((s) => s.effort === 'Pain')
  const order: Exercise[] =
    p.profile.path === 'Warrior'
      ? ['Push-up', 'Squat', 'Plank']
      : p.profile.path === 'Endurance'
        ? ['Plank', 'Squat', 'Push-up']
        : ['Squat', 'Plank', 'Push-up']
  const exercise = order[(n - 1) % 3]
  const targets = Object.fromEntries(
    order.map((ex) => {
      const recent = sessions(days)
        .filter((s) => s.exercise === ex)
        .slice(-3)
      let base = ex === 'Plank' ? 10 : ex === 'Squat' ? 5 : 3
      if (p.profile.experience === 'Regular') base += 2
      const prev = recent.at(-1)
      if (prev) {
        base = prev.target
        if (
          ['Hard', 'Pain'].includes(prev.effort) ||
          prev.count < prev.target ||
          last?.review === 'Tired'
        )
          base = Math.max(1, Math.floor(base * 0.8))
        else if (
          (p.paid !== null || n > 7) &&
          recent.length === 3 &&
          recent.every(
            (s) => s.target === base && s.effort === 'Easy' && s.count >= base && s.quality >= 80,
          )
        )
          base = Math.min(ex === 'Plank' ? 45 : 15, base + 1)
      }
      return [ex, base]
    }),
  ) as Record<Exercise, number>
  return { rest: !!rest, exercise, targets }
}
export function battle(p: Player, week: number) {
  const start = week * 7 + 1,
    length = Math.min(7, 181 - start)
  const days = p.days.filter((d) => d.n >= start && d.n < start + length)
  const goals = [0, 1, 7, 5].map((i) => days.filter((d) => d.done.includes(i)).length)
  const total = goals.reduce((a, b) => a + b, 0)
  return {
    week,
    length,
    goals,
    progress: Math.floor((100 * total) / (4 * length)),
    ready: total >= 3 * length,
    enemy: p.foes[week],
    name: foes[week],
    arc: arcs[Math.min(5, Math.floor(week / 4))],
    won: p.wins.includes(week),
  }
}
export function cutoff(now: number, offset = 0) {
  const date = new Date(now)
  return Date.UTC(
    date.getUTCFullYear(),
    date.getUTCMonth() + (date.getUTCDate() < 13 ? -1 : 0) + offset,
    13,
  )
}
export const tier = (score: number) =>
  classes[[250, 400, 550, 700, 850, 900, 950, 1001].findIndex((v) => score < v)]
export function assess(p: Player, from: number, to: number) {
  const days = [...p.trialDays, ...p.days]
    .filter((d) => d.at >= from && d.at < to)
    .map((d) => ({ ...d, sessions: d.sessions.filter((s) => s.at >= from && s.at < to) }))
  const active = days.filter((d) => sessions([d]).some((s) => s.count > 0 && s.quality >= 65))
  const records = sessions(active).filter((s) => s.count > 0 && s.quality >= 65)
  const window = Math.max(7, Math.ceil((to - Math.max(from, p.start)) / DAY))
  const consistency = Math.min(100, Math.round((100 * active.length) / Math.ceil((window * 5) / 7)))
  const avg = (fn: (s: Session) => number) =>
    records.reduce((v, s) => v + fn(s), 0) / Math.max(1, records.length)
  const quality = Math.round(avg((s) => s.quality))
  const performance = avg((s) => Math.min(1, s.count / s.target))
  const gain = avg((s) => {
    const first = records.find((r) => r.exercise === s.exercise)!
    return Math.max(
      0,
      Math.min(
        1,
        ((Math.min(s.count, s.target * 1.2) - Math.min(first.count, first.target)) / first.target) * 3,
      ),
    )
  })
  const balance = new Set(records.map((s) => s.exercise)).size / 3
  const recovery = days.filter((d) => d.done.includes(5)).length / window
  const score = Math.min(
    1000,
    Math.round(
      300 * performance + 2.5 * consistency + 200 * gain + 150 * balance + 100 * Math.min(1, recovery),
    ),
  )
  return {
    score,
    rank: tier(score),
    quality,
    consistency,
    gain,
    eligible: active.length >= 3 && to - p.start >= 7 * DAY,
  }
}
export function budget(day: number, week?: number) {
  return week === undefined ? (day >= 1 && day <= 180 ? 1200 : 0) : week >= 0 && week < 26 ? 3000 : 0
}
