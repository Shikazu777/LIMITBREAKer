import type { Day } from './rules.ts'

export const readinessThreshold = 75
export const walkReferenceMetres = 5000

// Cumulative rounding keeps the displayed factors and the integer result identical.
export function factors(rows: [string, number, number][], round = Math.round) {
  let sum = 0
  return rows.map(([name, max, ratio]) => {
    const before = round(sum)
    sum += max * Math.max(0, Math.min(1, ratio))
    return { name, max, points: round(sum) - before }
  })
}
export function readiness(days: Day[], length: number) {
  const goals = [0, 1, 7, 5].map((i) => days.filter((d) => d.done.includes(i)).length)
  const completed = goals.reduce((a, b) => a + b, 0)
  // One daily attribute practice target. Rest is an equivalent Recovery objective.
  const practice = days.reduce(
    (total, d) =>
      total +
      (d.recovery
        ? 1
        : Math.min(
            1,
            Math.max(0, ...d.sessions.filter((r) => r.verified).map((r) => r.count / r.target)),
          )),
    0,
  )
  const breakdown = factors(
    [
      ['Quest completion', 65, completed / (4 * length)],
      ['Attribute practice', 20, practice / length],
      ['Recovery', 15, goals[3] / length],
    ],
    Math.floor,
  )
  const progress = breakdown.reduce((sum, x) => sum + x.points, 0)
  const completion = Math.floor((100 * completed) / (4 * length))
  return {
    goals,
    breakdown,
    progress,
    completion,
    threshold: readinessThreshold,
    ready: progress >= readinessThreshold && completion >= readinessThreshold,
  }
}
