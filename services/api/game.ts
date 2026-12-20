import {applyAssessment} from './assessment.ts'
import { canTrain, practice } from '../../packages/practice.ts'
import { walkReferenceMetres } from '../../packages/scoring.ts'
import { definitions, lessons } from '../../packages/progression.ts'
import { randomUUID } from 'node:crypto'
import { Counter, exercises, type Sample } from '../../packages/pose.ts'
import {
  stats,
  calendar,
  plan,
  life,
  assess,
  battle,
  cutoff,
  budget,
  pathways,
  mealTypes,
  modes,
  type Day,
  type Player,
  type Profile,
} from '../../packages/rules.ts'
import { guard, type Store } from './store.ts'
export type Body = Record<string, any>
export function str(v: unknown, max = 80) {
  guard(typeof v === 'string' && v.trim().length && v.length <= max)
  return v.trim()
}
function num(v: unknown, max: number, min = 0) {
  guard(Number.isInteger(v) && Number(v) >= min && Number(v) <= max)
  return Number(v)
}
function profile(b: Body): Profile {
  const name = str(b.name, 20)
  guard(/^[a-zA-Z0-9_]{3,20}$/.test(name), 'Use 3–20 letters, digits or underscores.')
  guard(pathways.includes(b.path) && modes.includes(b.mode) && ['New', 'Regular'].includes(b.experience))
  guard(b.wake < b.sleep && b.quietStart <= b.quietEnd, 'Check your active and quiet hours.')
  const result:Profile = {
    name,
    path: b.path,
    age: num(b.age, 120, 18),
    mode: b.mode,
    experience: b.experience,
    limited: b.limited === true,
    goal: str(b.goal),
    diet: str(b.diet),
    wake: num(b.wake, 23),
    sleep: num(b.sleep, 24),
    quietStart: num(b.quietStart, 23),
    quietEnd: num(b.quietEnd, 24),
    zone: str(b.zone),
    public: false,
    share: false,
    research: false,
    avatar: 0,
  }
  if(b.assessment)applyAssessment(result,b.assessment)
  return result
}
export function create(b: Body, now: number): Player {
  const p: Player = {
    profile: profile(b),
    start: now,
    paid: null,
    days: [],
    wins: [],
    foes: {},
    trialWins: [],
    trialDays: [],
  }
  calendar(now,p.profile.zone)
  p.baseline=p.profile.experience
  if(p.profile.assessment)p.assessments=[{at:now,weight:p.profile.assessment.weight,method:p.profile.method!}]
  p.foes[0] = stats(p).attributes
  return p
}
function blank(n: number, at: number): Day {
  return { n, at, done: [], water: 0, recovery: false, sessions: [], meals: [] }
}
// A missed week consumes one distinct later success. Match the latest misses
// first so no credit can be reused, even when earlier weeks are claimed last.
function encounters(p: Player, n: number, now: number) {
  const size = Math.min(p.paid === null ? 3 : 26, Math.ceil(n / 7))
  const weeks = Array.from({ length: size }, (_, i) => battle(p, i))
  const closed = (i: number) => n > i * 7 + weeks[i].length
  function rematch(index: number) {
    let credits = 0
    for (let i = size - 1; i >= 0; i--) {
      if (!closed(i)) continue
      if (weeks[i].ready) credits++
      else if ((weeks[i].won || i === index) && --credits < 0) return false
    }
    return true
  }
  // Locate the first whole-hour offset past the boundary of the next local campaign week, including DST transitions.
  const current = weeks.at(-1)!
  const until = calendar(now, p.profile.zone) + current.week * 7 + current.length + 1 - n
  let lo = 0,
    hi = 9 * 24
  while (hi - lo > 1) {
    const mid = Math.floor((lo + hi) / 2)
    if (calendar(now + mid * 3600000, p.profile.zone) < until) lo = mid
    else hi = mid
  }
  return weeks.map((v, i) => ({
    ...v,
    remainingHours: closed(i) ? 0 : hi,
    available: closed(i) && !v.won && (v.ready || rematch(i)),
  }))
}
export function view(s: Store, id: string, p: Player, now: number) {
  const { n, active, phase } = life(p, now),
    week = Math.min(p.paid === null ? 2 : 25, Math.floor((n - 1) / 7))
  const history = s.all('SELECT * FROM ranks WHERE uid=? ORDER BY at DESC', id)
  const day = p.days.find((d) => d.n === n) ?? blank(n, now)
  const metrics = stats(p, cutoff(now))
  const wallet = s.wallet(id, p.paid === null ? 'trial' : 'season')
  const rewards =
    p.paid === null ? wallet.entries : [...wallet.entries, ...s.wallet(id, 'trial').entries]
  metrics.period +=
    500 *
    rewards.filter((e) => e.at >= cutoff(now) && e.source === 'Budget' && e.ref.startsWith('Week '))
      .length
  const battles = encounters(p, n, now)
  return {
    p,
    n,
    active,
    phase,
    day,
    now,
    week,
    battles,
    plan: plan(p, n),
    stats: metrics,
    history,
    estimate: assess(p, cutoff(now), now + 1),
    next: cutoff(now, 1),
    wallet,
  }
}
export type State = ReturnType<typeof view>
export function play(s: Store, id: string, p: Player, action: string, b: Body, now: number) {
  const { n, phase, active } = life(p, now)
  if (action === 'privacy') {
    if (b.public !== true) s.run('UPDATE ranks SET listed=0 WHERE uid=?', id)
    Object.assign(p.profile, {
      public: b.public === true,
      share: b.share === true,
      research: b.research === true,
      avatar: num(b.avatar, 1),
    })
    return
  }
  if (action === 'subscribe') {
    guard(phase === 'TRIAL_EXPIRED_GRACE', 'Available during grace only.')
    p.paid = now
    p.trialDays = p.days
    p.trialWins = p.wins
    p.days = []
    p.wins = []
    p.foes = { 0: stats(p).attributes }
    return
  }
  if (action === 'withdraw') {
    guard(p.paid !== null)
    s.withdraw(id, now, !active)
    return
  }
  const program = p.paid === null ? 'trial' : 'season'
  if (action === 'battle') {
    const w = num(b.week, p.paid === null ? 2 : 25)
    const encounter = encounters(p, n, now)[w]
    guard(encounter?.available, 'Finish the week and meet both thresholds or earn a later rematch.')
    p.wins.push(w)
    s.earn(id, program, 'Week ' + (w + 1), budget(n, w), now)
    if (p.wins.length === 26) s.earn(id, program, 'Campaign', 6000, now)
    return
  }
  guard(active && n === b.day, 'This quest day ended. Refresh your plan.')
  if(action==='assessment'){
    const old=p.profile
    const next=profile({...b,name:old.name,zone:old.zone})
    guard(next.assessment)
    p.baseline??=old.experience
    p.profile={...next,public:old.public,share:old.share,research:old.research,avatar:old.avatar}
    ;(p.assessments??=[]).push({at:now,weight:next.assessment.weight,method:next.method!})
    return
  }
  if (action === 'nutritionGoals') {
    if (b.clear === true) delete p.profile.nutritionGoals
    else
      p.profile.nutritionGoals = {
        kcal: num(b.kcal, 10000, 1),
        protein: num(b.protein, 500, 1),
        carbs: num(b.carbs, 1000, 1),
        fat: num(b.fat, 500, 1),
      }
    return
  }
  if (action === 'lesson') {
    const index = num(b.index, lessons.length - 1)
    guard(b.answer === lessons[index].correct, 'Try again. Think about a safe, sustainable choice.')
    p.lessons ??= {}
    p.lessons[index] ??= now
    return
  }
  const d = p.days.find((d) => d.n === n) ?? blank(n, now)
  if (!p.days.includes(d)) p.days.push(d)
  const target = plan(p, n)
  const done = (i: number) => {
    if (!d.done.includes(i)) {
      d.done.push(i)
      d.doneAt ??= {}
      d.doneAt[i] = now
    }
  }
  if (action === 'practice') {
    guard(canTrain(target.rest, d), 'Recovery day or session limit reached.')
    const entry = practice.find(([name]) => name === b.exercise)
    guard(entry && ['Easy', 'Steady', 'Hard', 'Pain'].includes(b.effort))
    d.practice ??= []
    d.practice.push({ exercise: entry[0], count: num(b.count, 3600, 1), at: now, effort: b.effort })
  } else if (action === 'walk') {
    guard(!d.recovery && !target.rest, 'Recovery day. Use the adapted quest.')
    d.walkMetres = num(b.metres, 100000, 0)
    if (d.walkMetres >= walkReferenceMetres) done(4)
  } else if (action === 'meal') {
    guard(Number(b.portion) >= 1 && Number(b.portion) <= 10000, 'Enter grams between 1 and 10000.')
    guard(b.type === undefined || mealTypes.includes(b.type))
    const meal = {
      ...(b.type ? { type: b.type } : {}),
      name: str(b.name),
      kcal: num(b.kcal, 10000),
      protein: num(b.protein, 500),
      ...(b.carbs !== undefined ? { carbs: num(b.carbs, 1000) } : {}),
      ...(b.fat !== undefined ? { fat: num(b.fat, 500) } : {}),
      portion: str(b.portion),
      id: randomUUID(),
      at: now,
    }
    const prev = d.meals.find((m) => m.id === b.edit)
    guard(!b.edit || prev, 'Meal no longer exists.')
    if (prev) Object.assign(prev, { ...meal, id: prev.id, at: prev.at })
    else {
      guard(d.meals.length < 30)
      d.meals.push(meal)
    }
    done(1)
  } else if (action === 'water') {
    d.water = Math.min(2000, d.water + 250)
    if (d.water >= 2000) done(2)
  } else if (action === 'rest') {
    if (!d.recovery) d.practiced = d.done.filter((i) => i === 3 || i === 4)
    d.recovery = true
    done(0)
    done(5)
    done(3)
    done(4)
  } else if (action === 'quest') {
    const i = num(b.index, 7, 3)
    if (i === 7) {
      guard(!d.done.includes(7), 'Review already submitted.')
      guard(['Good', 'Tired', 'Unwell', 'Pain'].includes(b.review))
      d.review = b.review
    }
    done(i)
  } else if (action === 'manual' || action === 'finish') {
    guard(exercises.includes(b.exercise) && ['Easy', 'Steady', 'Hard', 'Pain'].includes(b.effort))
    guard(canTrain(target.rest, d), 'Recovery day or session limit reached.')
    const exercise = b.exercise as keyof typeof target.targets
    let count = 0,
      quality = 0,
      invalid = 0,
      duration = 0
    if (action === 'finish') {
      const ticket = s.one('SELECT * FROM tickets WHERE uid=? AND id=?', id, str(b.ticket))
      guard(
        ticket &&
          !ticket.used &&
          ticket.exercise === exercise &&
          ticket.day === n &&
          now - ticket.at <= 30 * 60000,
        'Invalid or expired session.',
      )
      guard(Array.isArray(b.frames) && b.frames.length > 0 && b.frames.length <= 18000)
      const c = new Counter(exercise)
      for (const x of b.frames as Sample[]) {
        guard(
          Array.isArray(x) &&
            x.length === 4 &&
            x.every(Number.isInteger) &&
            x[0] >= c.last + 1 &&
            x[0] <= now - ticket.at + 1500 &&
            x.slice(1).every((a) => a >= 0 && a <= 180) &&
            x[3] <= 100,
          'Invalid frame sequence.',
        )
        c.feed(x)
      }
      count = c.count
      quality = Math.round((100 * c.good) / c.frames)
      invalid = c.invalid
      duration = c.last
      s.run('UPDATE tickets SET used=1 WHERE id=?', ticket.id)
    } else count = num(b.count, 3600, 1)
    const verified = quality >= 65 && count > 0
    const previous = stats(p)
    const w = Math.floor((n - 1) / 7)
    const before = battle(p, w).progress
    const scoreBefore = assess(p, cutoff(now), now + 1).score
    const record =
      verified &&
      ![...p.trialDays, ...p.days].some((day) =>
        day.sessions.some((r) => r.verified && r.exercise === exercise && r.count >= count),
      )
    const verifiedQuest = verified && count >= target.targets[exercise] && !d.done.includes(0)
    d.sessions.push({
      id: randomUUID(),
      exercise,
      count,
      quality,
      verified,
      invalid,
      at: now,
      duration,
      target: target.targets[exercise],
      effort: b.effort,
    })
    if (verifiedQuest) done(0)
    const after = stats(p)
    d.sessions.at(-1)!.receipt = {
      xp: after.xp - previous.xp,
      record,
      verifiedQuest,
      before,
      after: battle(p, w).progress,
      scoreBefore,
      scoreAfter: assess(p, cutoff(now), now + 1).score,
      gains: after.skills
        .map((v, i) => ({
          name: v.name,
          amount: v.xp - previous.skills[i].xp,
          parts: v.parts.flatMap((value, j) =>
            value > previous.skills[i].parts[j]
              ? [{ name: definitions[i].parts[j], amount: value - previous.skills[i].parts[j] }]
              : [],
          ),
        }))
        .filter((x) => x.amount > 0),
    }
  } else guard(false, 'Unknown action.')
  for (const [i, label] of [
    [0, 'Movement'],
    [1, 'Meal'],
    [5, 'Recovery'],
    [7, 'Review'],
  ] as const)
    if (d.done.includes(i)) s.earn(id, program, 'Day ' + n + ' · ' + label, budget(n) / 4, now)
}
