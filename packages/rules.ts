import { weekdays } from './programme.ts'
import { focusFor } from './characters.ts'
import type { PracticeName } from './practice.ts'
import { factors, readiness } from './scoring.ts'
import { progression, type Receipt } from './progression.ts'
import type { Exercise } from './pose.ts'
export const DAY = 86400000,
  classes = ['E', 'D', 'C', 'B', 'A', 'S', 'SS', 'SSS']
export const pathways = ['Shadow', 'Warrior', 'Endurance', 'Assassin', 'Combat']
export const modes = ['Casual', 'Balanced', 'Dedicated', 'Hardcore']
export const tasks = [
  'Daily training',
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
export const mealTypes = ['Breakfast', 'Lunch', 'Snack', 'Dinner']
export type Profile = {
  assessment?: import('./programme.ts').Assessment
  method?: string
  nutritionGoals?: { kcal: number; protein: number; carbs: number; fat: number }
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
  verified?: boolean
  capture?: string
  items?: { name: string; grams: number }[]
  fibre?: number
  sodium?: number
  sugar?: number
  type?: string
  id: string
  name: string
  kcal: number
  protein: number
  carbs?: number
  fat?: number
  portion: string
  at: number
}
export type Session = {
  scope?: string
  receipt?: Receipt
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
  opportunities?: import('./quests.ts').Quest[]
  assignment?: { exercise: Exercise; targets: Record<Exercise, number>; walk: number }
  reason?: string
  breaks?: { scope: string; at: number }[]
  restKind?: string
  raid?: import('./quests.ts').Raid
  walks?: { at: number; metres: number; steps: number; seconds: number }[]
  practice?: { exercise: PracticeName; count: number; at: number; effort: string }[]
  walkMetres?: number
  doneAt?: Record<number, number>
  practiced?: number[]
  n: number
  done: number[]
  meals: Meal[]
  water: number
  recovery: boolean
  sessions: Session[]
  at: number
  review?: string
}
export type Signal = {
  key: string
  title: string
  detail: string
  at: number
  read: boolean
  route: 'Quests' | 'Progress' | 'Assessment' | 'Rivals' | 'Story' | 'Records'
}
export type Player = {
  signals?: Signal[]
  lastBrief?: string
  lastAssessment?: number
  lessons?: Record<number, number>
  activeRivals?: string[]
  custom?: {
    id: string
    name: string
    exercise: Exercise
    primary: string[]
    secondary: string[]
    bio: string
    archetype: string
    philosophy: string
    personality: string
    method: string
    difficulty: string
    preferred: string
    portrait?: string
  }[]
  baseline?: string
  assessments?: { at: number; weight: number; method: string }[]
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
export function stats(p: Player, from = 0) {
  return progression(p, from)
}
export function plan(p: Player, n: number) {
  const days = [...p.trialDays, ...p.days].filter((d) => p.trialDays.includes(d) || d.n < n)
  const last = days.at(-1)
  const today = p.days.find((d) => d.n === n)
  const a = p.profile.assessment
  const weekday =
    weekdays[new Date((calendar(p.paid ?? p.start, p.profile.zone) + n - 1) * DAY).getUTCDay()]
  const light = !!(
    last?.review === 'Tired' ||
    last?.sessions.some((x) => x.effort === 'Hard') ||
    today?.review === 'Tired' ||
    a?.injuries
  )
  const rest =
    today?.review === 'Pain' ||
    today?.review === 'Unwell' ||
    today?.practice?.some((s) => s.effort === 'Pain') ||
    today?.sessions.some((s) => s.effort === 'Pain') ||
    p.profile.limited ||
    (a ? a.recovery.includes(weekday) : n % 7 === 0) ||
    today?.recovery ||
    last?.review === 'Pain' ||
    last?.review === 'Unwell' ||
    last?.practice?.some((s) => s.effort === 'Pain') ||
    last?.sessions.some((s) => s.effort === 'Pain')
  const rotations: Record<string, Exercise[]> = {
    Shadow: ['Squat', 'Plank', 'Push-up'],
    Warrior: ['Push-up', 'Squat', 'Plank'],
    Endurance: ['Plank', 'Squat', 'Push-up'],
    Assassin: ['Squat', 'Push-up', 'Plank'],
    Combat: ['Push-up', 'Plank', 'Squat'],
  }
  const order: Exercise[] = rotations[p.profile.path] ?? rotations.Shadow
  const ids = p.activeRivals ?? [],
    id = ids[(n - 1) % ids.length]
  const rival = focusFor(id) ?? p.custom?.find((x) => x.id === id)
  const goalOrder: Exercise[] =
    p.profile.goal === 'Endurance'
      ? ['Plank', 'Squat', 'Push-up']
      : ['Muscle building', 'Strength development', 'Calisthenics mastery'].includes(p.profile.goal)
        ? ['Push-up', 'Squat', 'Plank']
        : order
  const exercise =
    today?.assignment?.exercise ??
    (rival && n % 3 !== 0 && !light ? rival.exercise : goalOrder[(n - 1) % 3])
  const adjusted: string[] = []
  const targets = Object.fromEntries(
    order.map((ex) => {
      const recent = sessions(days)
        .filter(
          (s) =>
            s.exercise === ex && (!s.scope || s.scope === 'Training' || s.scope.startsWith('Daily-')),
        )
        .slice(-3)
      let base = ex === 'Plank' ? 10 : ex === 'Squat' ? 5 : 3
      if (p.profile.experience === 'Regular') {
        base += 2
        if (p.profile.path === 'Warrior' && ex === 'Push-up') base += 1
        if (p.profile.path === 'Endurance' && ex === 'Plank') base += 5
        if (p.profile.path === 'Assassin' && ex === 'Squat') base += 1
      }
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
      if (prev && base > prev.target)
        adjusted.push(ex + ' increased after three comfortable verified sets.')
      if (prev && base < prev.target) adjusted.push(ex + ' reduced after difficulty or fatigue.')
      if (light || (a?.minutes ?? 30) < 15) base = Math.max(1, Math.floor(base * 0.8))
      return [ex, base]
    }),
  ) as Record<Exercise, number>
  const walk =
    today?.assignment?.walk ??
    Math.min(
      a?.activity === 'Active' ? 5000 : a?.activity === 'Moderate' ? 3000 : 1500,
      (a?.minutes ?? 30) * 60,
    ) * (light ? 0.5 : 1)
  const reason = rest
    ? 'Recovery takes priority today.'
    : light
      ? 'Lighter load for fatigue or injury history.'
      : (today?.reason ??
        (adjusted.join(' ') ||
          (rival
            ? 'Rival focus replaces part of your routine.'
            : 'Starting load from your experience, goal and available time.')))
  return {
    rest: !!rest,
    exercise,
    targets: today?.assignment?.targets ?? targets,
    reason,
    light,
    walk,
    rival,
  }
}
export function battle(p: Player, week: number) {
  const start = week * 7 + 1,
    length = Math.min(7, 181 - start)
  const days = p.days.filter((d) => d.n >= start && d.n < start + length)
  return {
    week,
    length,
    ...readiness(days, length),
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
export const tierBounds = [250, 400, 550, 700, 850, 900, 950, 1001]
export const tier = (score: number) => classes[tierBounds.findIndex((v) => score < v)]
export function assess(p: Player, from: number, to: number) {
  const days = [...p.trialDays, ...p.days].map((d) => ({
    ...d,
    sessions: d.sessions.filter((s) => s.at >= from && s.at < to),
  }))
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
  const recovery =
    days.filter((d) => {
      const at = d.doneAt?.[5] ?? d.at
      return d.done.includes(5) && at >= from && at < to
    }).length / window
  const breakdown = factors([
    ['Performance', 300, performance],
    ['Consistency', 250, consistency / 100],
    ['Improvement', 200, gain],
    ['Balance', 150, balance],
    ['Recovery', 100, recovery],
  ])
  const score = breakdown.reduce((sum, item) => sum + item.points, 0)
  return {
    score,
    breakdown,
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
