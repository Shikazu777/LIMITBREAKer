import { calendar, life, plan, DAY, type Player, type Day } from '../../packages/rules.ts'
import { instant, hours, HOUR, type Quest } from '../../packages/quests.ts'
import { guard, type Store } from './store.ts'
function setting(name: string, fallback: number) {
  const v = Number(process.env['LB_' + name + '_PAISE'] ?? fallback)
  guard(Number.isSafeInteger(v) && v >= 0, 'Invalid reward setting')
  return v
}
export const amounts = {
  Hourly: setting('HOURLY', 100),
  Daily: setting('DAILY', 450),
  Walk: setting('WALK', 300),
  Meal: setting('MEAL', 150),
  Rival: setting('RIVAL', 100),
  Boss: setting('BOSS', 3000),
  fee: setting('FEE', 0),
}
guard(
  amounts.Hourly * 2 + amounts.Daily + amounts.Walk + amounts.Meal + amounts.Rival <= 1200 &&
    amounts.Boss <= 3000 &&
    amounts.fee < 50000,
  'Reward policy exceeds programme budget.',
)
function allocate(p: Player, d: Day, day: number) {
  const a = p.profile.assessment,
    t = plan(p, d.n),
    zone = p.profile.zone
  const start = Math.max(instant(day, 0, zone), p.paid ?? p.start),
    end = instant(day + 1, 0, zone)
  const quests: Quest[] = []
  function add(
    kind: Quest['kind'],
    exercise: Quest['exercise'],
    target: number,
    from = start,
    to = end,
    rival?: string,
  ) {
    quests.push({
      events: [{ state: 'Allocated', at: from }],
      key: kind + '-' + from,
      kind,
      exercise,
      target,
      start: from,
      end: to,
      count: 0,
      status: 'Allocated',
      amount: amounts[kind],
      xp: kind === 'Hourly' || kind === 'Rival' ? 5 : 10,
      rival,
    })
  }
  const sunday = new Date(day * DAY).getUTCDay() === 0
  if (!t.rest) {
    if (!sunday && !t.light) {
      const schedule = hours(p.profile)
      for (const [i, h] of schedule.entries()) {
        const from = instant(day, h, zone),
          until = Math.min(from + HOUR, instant(day, h + 1, zone))
        if (until <= start || until <= from) continue
        const ex = (d.n + i) % 2 ? 'Push-up' : 'Squat'
        add('Hourly', ex, Math.max(1, Math.ceil(t.targets[ex] / 2)), Math.max(start, from), until)
      }
    }
    add('Daily', t.exercise, t.targets[t.exercise])
    if (!sunday && !t.light && t.rival && (a?.minutes ?? 25) >= 20)
      add(
        'Rival',
        t.rival.exercise,
        Math.ceil(t.targets[t.rival.exercise] * 0.6),
        start,
        end,
        t.rival.id,
      )
    add('Walk', 'Walking', t.walk)
  }
  add('Meal', 'Meal', 1)
  d.opportunities = quests
  d.reason = t.reason
  d.assignment = { exercise: t.exercise, targets: t.targets, walk: t.walk }
}
export function close(q: Quest, status: Quest['status'], now: number) {
  if (q.status === 'Allocated') {
    q.status = status
    q.at = now
    q.events?.push({
      at: now,
      state: status === 'Earned' ? 'Earned' : status === 'Recovery' ? 'Protected' : 'Expired',
    })
  }
}
export function reconcile(p: Player, now: number) {
  const { n } = life(p, now)
  const max = Math.min(n, p.paid === null ? 21 : 180)
  const first = calendar(p.paid ?? p.start, p.profile.zone)
  const start = p.days.findLast((x) => x.opportunities)?.n ?? Math.min(n, max)
  for (let i = start; i <= max; i++) {
    let d = p.days.find((x) => x.n === i)
    if (!d) {
      d = {
        at: instant(first + i - 1, 0, p.profile.zone),
        n: i,
        meals: [],
        sessions: [],
        water: 0,
        recovery: false,
        done: [],
      }
      p.days.push(d)
    }
    if (!d.opportunities) allocate(p, d, first + i - 1)
    const rest = plan(p, i).rest
    if (
      i < n &&
      rest &&
      d.review &&
      d.restKind !== 'Today' &&
      !d.sessions.length &&
      !d.done.includes(5)
    ) {
      d.done.push(5)
      ;(d.doneAt ??= {})[5] = instant(first + i, 0, p.profile.zone) - 1
    }
    for (const q of d.opportunities!) {
      if (now >= q.end) close(q, 'Missed', q.end)
      else if (q.kind === 'Rival' && q.rival && !p.activeRivals?.includes(q.rival))
        close(q, 'Recovery', now)
      else if (
        q.kind === 'Hourly' &&
        !hours(p.profile).includes(
          Number(
            new Intl.DateTimeFormat('en-GB', {
              timeZone: p.profile.zone,
              hour: 'numeric',
              hourCycle: 'h23',
            }).format(q.start),
          ),
        )
      )
        close(q, 'Recovery', now)
      else if (q.kind !== 'Meal' && (rest || d.recovery))
        close(q, d.restKind === 'Today' ? 'Skipped' : 'Recovery', now)
      else if (
        (q.kind === 'Hourly' || q.kind === 'Rival') &&
        (d.review === 'Tired' || d.sessions.some((x) => x.effort === 'Hard'))
      )
        close(q, 'Recovery', now)
    }
    if (d.raid?.status === 'Active' && (i < n || rest || d.recovery)) d.raid.status = 'Stopped'
  }
}
export function checking(q: Quest | undefined, now: number) {
  if (q?.status === 'Allocated' && now >= q.start && now < q.end)
    q.events?.push({ state: 'Pending verification', at: now })
}
export function earn(s: Store, id: string, p: Player, d: Day, q: Quest, now: number) {
  guard(
    q.status === 'Allocated' && q.start <= now && now < q.end && q.count >= q.target,
    'Quest no longer available.',
  )
  q.events?.push({ state: 'Verified', at: now })
  close(q, 'Earned', now)
  if (q.amount)
    s.earn(id, p.paid === null ? 'trial' : 'season', 'Day ' + d.n + ' · ' + q.key, q.amount, now)
}
export function rest(d: Day, scope: string, now: number) {
  guard(['Hour', 'Today', 'Medical'].includes(scope), 'Choose a rest period.')
  const hourly = d.opportunities?.find(
    (q) => q.kind === 'Hourly' && q.status === 'Allocated' && q.start <= now && now < q.end,
  )
  if (scope === 'Hour') {
    guard(hourly, 'No active hourly quest.')
    close(hourly, 'Skipped', now)
  } else {
    d.restKind = scope
    d.recovery = true
    if (scope === 'Medical') d.review = 'Pain'
    for (const q of d.opportunities ?? [])
      if (q.kind !== 'Meal') close(q, scope === 'Today' ? 'Skipped' : 'Recovery', now)
    if (d.raid?.status === 'Active') d.raid.status = 'Stopped'
  }
  ;(d.breaks ??= []).push({ scope, at: now })
}
