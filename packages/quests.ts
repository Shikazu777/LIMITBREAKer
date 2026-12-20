import type { Exercise } from './pose.ts'
import type { Profile } from './rules.ts'
export type Quest = {
  events?: {
    state:
      | 'Allocated'
      | 'Pending verification'
      | 'Incomplete'
      | 'Unconfirmed'
      | 'Verified'
      | 'Earned'
      | 'Expired'
      | 'Protected'
    at: number
  }[]
  key: string
  kind: 'Hourly' | 'Daily' | 'Walk' | 'Meal' | 'Rival'
  exercise: Exercise | 'Walking' | 'Meal'
  start: number
  end: number
  target: number
  count: number
  amount: number
  xp: number
  rival?: string
  status: 'Allocated' | 'Missed' | 'Skipped' | 'Recovery' | 'Earned'
  at?: number
}
export type Raid = {
  started: number
  next: number
  stage: number
  status: 'Active' | 'Failed' | 'Won' | 'Stopped'
  stages: { exercise: Exercise; target: number }[]
  rest: number
  week: number
}
export const HOUR = 3600000
const clocks = new Map<string, Intl.DateTimeFormat>()
function local(t: number, zone: string) {
  if (!clocks.has(zone))
    clocks.set(
      zone,
      new Intl.DateTimeFormat('sv-SE', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
    )
  return Date.parse(clocks.get(zone)!.format(t).replace(' ', 'T') + 'Z')
}
// Find the first instant at or after a local wall time. Use the earlier occurrence on a fall-back day.
export function instant(day: number, h: number, zone: string) {
  const wall = (day * 24 + h) * HOUR
  let lo = wall - 16 * HOUR,
    hi = wall + 16 * HOUR
  while (hi - lo > 60000) {
    const mid = Math.floor((lo + hi) / 120000) * 60000
    if (local(mid, zone) < wall) lo = mid
    else hi = mid
  }
  return hi
}
export function hours(p: Profile) {
  const a = p.assessment
  const slots: number[] = []
  for (let i = p.wake; i < p.sleep; i++) if (i < p.quietStart || i >= p.quietEnd) slots.push(i)
  const first = a?.preferred ?? slots[0]
  const spare = slots.find(
    (x) =>
      Math.abs(x - first) >=
      Math.max(
        3,
        ({ Casual: 6, Balanced: 5, Dedicated: 4, Hardcore: 3 } as Record<string, number>)[p.mode],
      ),
  )
  return slots.filter(
    (h) =>
      h === first ||
      (h === spare && p.mode !== 'Casual' && p.experience === 'Regular' && (a?.minutes ?? 30) >= 30),
  )
}
