import { manage } from './rivalry.ts'
import { estimatePlate, foods } from '../../packages/nutrition.ts'
import { checkWalk } from './evidence.ts'
import { unique } from './evidence.ts'
import { amounts, checking, earn, reconcile, rest } from './quests.ts'
import { advance, challenge, startRaid } from './raid.ts'
import { applyAssessment } from './assessment.ts'
import { canTrain } from '../../packages/practice.ts'
import { definitions } from '../../packages/progression.ts'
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
  const result: Profile = {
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
  if (b.assessment) applyAssessment(result, b.assessment)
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
  calendar(now, p.profile.zone)
  p.baseline = p.profile.experience
  if (p.profile.assessment)
    p.assessments = [{ at: now, weight: p.profile.assessment.weight, method: p.profile.method! }]
  p.foes[0] = stats(p).attributes
  return p
}
function blank(n: number, at: number): Day {
  return { n, at, done: [], water: 0, recovery: false, sessions: [], meals: [] }
}
// Historical encounters are read-only. Only the current local Sunday is playable.
function encounters(p: Player, n: number, now: number) {
  const size = Math.min(p.paid === null ? 3 : 26, Math.ceil(n / 7))
  const weeks = Array.from({ length: size }, (_, i) => battle(p, i))
  const raid = challenge(p, now)
  return weeks.map((v) => ({
    ...v,
    remainingHours: Math.max(0, Math.ceil((raid.until - now) / 3600000)),
    available: v.week === raid.week && raid.eligible,
  }))
}
export function view(s: Store, id: string, p: Player, now: number) {
  const { n, active, phase } = life(p, now),
    week = Math.min(p.paid === null ? 2 : 25, Math.floor((n - 1) / 7))
  reconcile(p, now)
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
    challenge: challenge(p, now),
    fees: amounts.fee,
    expiredPotential: p.days
      .flatMap((d) => d.opportunities ?? [])
      .reduce((v, q) => v + (['Missed', 'Skipped'].includes(q.status) ? q.amount : 0), 0),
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
    s.withdraw(id, now, !active, amounts.fee)
    return
  }
  guard(active && n === b.day, 'This quest day ended. Refresh your plan.')
  if (action === 'assessment') {
    const old = p.profile
    const next = profile({ ...b, name: old.name, zone: old.zone })
    guard(next.assessment)
    p.baseline ??= old.experience
    p.profile = {
      ...next,
      public: old.public,
      share: old.share,
      research: old.research,
      avatar: old.avatar,
    }
    ;(p.assessments ??= []).push({ at: now, weight: next.assessment.weight, method: next.method! })
    return
  }
  if (['createRival', 'activate', 'deactivate'].includes(action)) return manage(p, n, action, b)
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
  reconcile(p, now)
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
  if (action === 'rest') {
    rest(d, b.scope, now)
    s.run('UPDATE tickets SET used=1 WHERE uid=?', id)
  } else if (action === 'beginRaid') {
    startRaid(p, d, now)
    s.run('UPDATE tickets SET used=1 WHERE uid=?', id)
  } else if (action === 'stopRaid') {
    guard(d.raid?.status === 'Active')
    d.raid.status = 'Stopped'
    s.run('UPDATE tickets SET used=1 WHERE uid=?', id)
  } else if (action === 'verifyWalk') {
    const ticket = s.one(
      'SELECT * FROM tickets JOIN scopes ON id=ticket WHERE uid=? AND id=? AND used=0',
      id,
      str(b.ticket),
    )
    guard(
      ticket &&
        ticket.exercise === 'Walking' &&
        ticket.day === n &&
        now - ticket.at <= 3600000 &&
        !target.rest,
      'No active walking ticket.',
    )
    const q = d.opportunities?.find((q) => q.key === ticket.scope && q.kind === 'Walk')
    guard(q?.status === 'Allocated')
    checking(q, now)
    const walk = checkWalk(b.samples, now - ticket.at)
    unique(s, id, 'walk', b.samples, now)
    s.run('UPDATE tickets SET used=1 WHERE id=?', ticket.id)
    ;(d.walks ??= []).push({ ...walk, at: now })
    q.count += walk.metres
    d.walkMetres = q.count
    if (q.count < q.target) q.events?.push({ state: 'Incomplete', at: now })
    if (q.count >= q.target) {
      earn(s, id, p, d, q, now)
      done(4)
    }
  } else if (action === 'plate') {
    const mealQuest = d.opportunities?.find((q) => q.kind === 'Meal')
    checking(mealQuest, now)
    const photo = s.one('SELECT * FROM captures WHERE id=? AND uid=?', str(b.capture), id)
    guard(
      photo &&
        calendar(photo.at, p.profile.zone) === calendar(now, p.profile.zone) &&
        d.meals.length < 30,
    )
    guard(
      mealTypes.includes(b.type) && Array.isArray(b.items) && b.items.length > 0 && b.items.length <= 10,
    )
    const items = b.items.map((x: any) => {
      guard(foods.some((f) => f.name === x.name))
      return { name: str(x.name), grams: num(x.grams, 2000, 1) }
    })
    unique(s, id, 'plate', photo.hash, now)
    const totals = estimatePlate(items)
    d.meals.push({
      ...totals,
      name: items.map((x: any) => x.name).join(', '),
      portion: String(totals.portion),
      type: b.type,
      id: randomUUID(),
      at: now,
      items,
      capture: photo.id,
      verified: !!photo.verified,
    })
    const q = mealQuest
    if (q?.status === 'Allocated' && !photo.verified) q.events?.push({ state: 'Unconfirmed', at: now })
    if (q?.status === 'Allocated' && photo.verified) {
      q.count = 1
      earn(s, id, p, d, q, now)
      done(1)
    }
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
    if (prev)
      Object.assign(prev, {
        ...meal,
        id: prev.id,
        at: prev.at,
        items: undefined,
        fibre: undefined,
        sugar: undefined,
        sodium: undefined,
      })
    else {
      guard(d.meals.length < 30)
      d.meals.push(meal)
    }
  } else if (action === 'water') {
    d.water = Math.min(2000, d.water + 250)
    if (d.water >= 2000) done(2)
  } else if (action === 'quest') {
    guard(
      b.index === 7 && !d.done.includes(7) && ['Good', 'Tired', 'Unwell', 'Pain'].includes(b.review),
      'Only the daily review accepts a check-in.',
    )
    d.review = b.review
    done(7)
  } else if (action === 'finish') {
    guard(exercises.includes(b.exercise) && ['Easy', 'Steady', 'Hard', 'Pain'].includes(b.effort))
    guard(canTrain(target.rest, d), 'Recovery day or session limit reached.')
    const exercise = b.exercise as keyof typeof target.targets
    let count = 0,
      quality = 0,
      invalid = 0,
      duration = 0
    const scope = s.one('SELECT scope FROM scopes WHERE ticket=?', str(b.ticket))?.scope ?? 'Training'
    const raid = d.raid?.status === 'Active' ? d.raid : undefined
    guard((scope === 'Boss') === !!raid, 'Encounter has ended.')
    const q = d.opportunities?.find((q) => q.key === scope)
    const opportunity = raid
      ? undefined
      : (q ?? d.opportunities?.find((x) => x.kind === 'Daily' && x.exercise === exercise))
    checking(opportunity, now)
    const required = raid?.stages[raid.stage]?.target ?? q?.target ?? target.targets[exercise]
    {
      const ticket = s.one('SELECT * FROM tickets WHERE uid=? AND id=?', id, str(b.ticket))
      guard(
        ticket &&
          !ticket.used &&
          ticket.exercise === exercise &&
          ticket.at >= (p.paid ?? p.start) &&
          (!raid || ticket.at >= raid.next) &&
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
      unique(s, id, 'pose', b.frames, now)
      count = c.count
      quality = Math.round((100 * c.good) / c.frames)
      invalid = c.invalid
      duration = c.last
      s.run('UPDATE tickets SET used=1 WHERE id=?', ticket.id)
    }
    const verified = quality >= 65 && count > 0 && b.effort !== 'Pain'
    const previous = stats(p)
    const w = Math.floor((n - 1) / 7)
    const before = battle(p, w).progress
    const scoreBefore = assess(p, cutoff(now), now + 1).score
    const record =
      verified &&
      ![...p.trialDays, ...p.days].some((day) =>
        day.sessions.some((r) => r.verified && r.exercise === exercise && r.count >= count),
      )
    let verifiedQuest = false
    d.sessions.push({
      id: randomUUID(),
      exercise,
      count,
      quality,
      verified,
      invalid,
      at: now,
      duration,
      target: required,
      scope,
      effort: b.effort,
    })
    if (opportunity?.status === 'Allocated' && (!verified || count < opportunity.target))
      opportunity.events?.push({ state: verified ? 'Incomplete' : 'Unconfirmed', at: now })
    if (raid) advance(s, id, p, raid, d.sessions.at(-1)!)
    else if (verified) {
      const goal = opportunity
      if (goal && goal.status === 'Allocated' && goal.start <= now && now < goal.end) {
        goal.count = Math.max(goal.count, count)
        if (count >= goal.target) {
          earn(s, id, p, d, goal, now)
          verifiedQuest = true
          if (goal.kind === 'Daily') done(0)
        }
      }
    }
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
}
