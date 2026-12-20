import { calendar, type Day, type Profile } from './rules.ts'
import { instant } from './quests.ts'
export function allowed(p: Profile, at: number) {
  const h = Number(
    new Intl.DateTimeFormat('en-GB', { timeZone: p.zone, hour: 'numeric', hourCycle: 'h23' }).format(at),
  )
  return h >= p.wake && h < p.sleep && (h < p.quietStart || h >= p.quietEnd)
}
// Schedule only frozen opportunities. Refresh after every accepted activity.
export function schedule(p: Profile, d: Day, now: number, sunday: boolean, recovery: boolean) {
  const date = calendar(now, p.zone)
  const slots: { at: number; body: string }[] = []
  const add = (at: number, body: string) => {
    if (at > now + 1000 && allowed(p, at) && calendar(at, p.zone) === date) slots.push({ at, body })
  }
  const preferred = instant(date, p.assessment?.preferred ?? p.wake, p.zone)
  if (recovery) add(Math.max(now + 60000, preferred), 'Recovery first. Give yourself time to rest.')
  else if (sunday) add(preferred, 'Your Sunday challenge is available. Check readiness before starting.')
  for (const q of d.opportunities ?? []) {
    if (q.status !== 'Allocated') continue
    if (q.kind === 'Meal') {
      if (!d.meals.length)
        for (const time of (p.assessment?.mealTimes ?? '13:00').split(',')) {
          const [h, m] = time.trim().split(':').map(Number)
          if (!Number.isInteger(h) || h < 0 || h > 23 || !Number.isInteger(m) || m < 0 || m > 59)
            continue
          const at = instant(date, h, p.zone) + m * 60000
          if (at > now && allowed(p, at)) {
            add(at, 'Remember to log your meal.')
            break
          }
        }
    } else if (!recovery) {
      if (q.kind === 'Hourly') {
        add(q.start - 300000, q.exercise + ' window opens in five minutes.')
        add(q.end - 300000, 'Five minutes left in this window. Skip it if you need rest.')
      } else if (q.kind === 'Rival')
        add(preferred + 3600000, 'Your rival set is available. Review your load first.')
      else if (q.kind === 'Daily') add(preferred, 'Review today’s training plan.')
    }
  }
  const result: typeof slots = []
  for (const item of slots.sort((a, b) => a.at - b.at))
    if (item.at - (result.at(-1)?.at ?? 0) >= 1200000) result.push(item)
  return result.slice(0, 5)
}
