import type { Day, Player, Session } from './rules.ts'
export const definitions = [
  {
    name: 'Strength',
    short: 'STR',
    parts: [
      'Horizontal push',
      'Vertical push',
      'Horizontal pull',
      'Vertical pull',
      'Hip hinge',
      'Knee-dominant movements',
      'Core strength',
    ],
    help: 'Verified push-ups and squats count toward their respective movement patterns.',
  },
  {
    name: 'Conditioning',
    short: 'CON',
    parts: ['Cardiovascular conditioning', 'Work capacity', 'Exercise tolerance'],
    help: 'Verified work toward your assigned movement target builds work capacity.',
  },
  {
    name: 'Endurance',
    short: 'END',
    parts: ['Muscular endurance', 'Cardiovascular endurance', 'Sustained exercise performance'],
    help: 'Plank time tracks sustained effort. A logged walk counts as endurance practice.',
  },
  {
    name: 'Mobility',
    short: 'MOB',
    parts: ['Shoulder mobility', 'Hip mobility', 'General movement capability'],
    help: 'Complete mobility practice. A general check-in cannot establish joint-specific range.',
  },
  {
    name: 'Agility',
    short: 'AGI',
    parts: ['Coordination', 'Balance', 'Controlled movement'],
    help: 'Controlled squat practice counts when the target is verified with no partial reps and at least 90% usable frames.',
  },
  {
    name: 'Discipline',
    short: 'DIS',
    parts: ['Quest consistency', 'Training adherence', 'Long-term participation'],
    help: 'Daily reviews build consistency. Meeting a verified target builds adherence.',
  },
  {
    name: 'Recovery',
    short: 'REC',
    parts: ['Rest-day adherence', 'Recovery activities', 'Sustainable training participation'],
    help: 'Check in or log an adapted rest day. Both support your recovery goal.',
  },
  {
    name: 'Knowledge',
    short: 'KNW',
    parts: ['Exercise knowledge', 'Nutrition knowledge', 'Educational quest completion'],
    help: 'Complete learning checks in Progression. Each topic counts once.',
  },
]
export const lessons = [
  {
    question: 'What should you do if movement hurts?',
    options: ['Continue to the target', 'Stop and reassess'],
    correct: 1,
  },
  {
    question: 'What earns meal participation credit?',
    options: ['Logging a meal', 'Restricting calories'],
    correct: 0,
  },
]
export const attributeStep = 10
export const lessonXP = 5
export function sessionXP(d: Day) {
  return Math.min(
    25,
    d.sessions.filter((s) => s.verified).reduce((v, s) => v + s.count, 0),
  )
}
export function progression(p: Player, from: number) {
  const days = [...p.trialDays, ...p.days]
  const totals = definitions.map((d) => d.parts.map(() => 0)),
    recent = definitions.map(() => 0)
  let period = 0
  function credit(index: number, part: number, amount: number, at: number) {
    totals[index][part] += amount
    if (at >= from) recent[index] += amount
  }
  const daily = days.map((d) => {
    const valid = d.sessions.filter((s) => s.verified)
    // Best fraction per movement per day. Extra repetitions never add attribute levels.
    const best = new Map<string, Session>()
    let remaining = 25
    for (const r of valid) {
      const old = best.get(r.exercise)
      const amount = Math.min(10, Math.floor((10 * r.count) / r.target))
      const previous = old ? Math.min(10, Math.floor((10 * old.count) / old.target)) : 0
      if (amount > previous) {
        if (r.exercise === 'Plank') credit(2, 2, amount - previous, r.at)
        else credit(0, r.exercise === 'Push-up' ? 0 : 5, amount - previous, r.at)
        credit(1, 1, amount - previous, r.at)
        if (amount === 10) credit(5, 1, 2, r.at)
        best.set(r.exercise, r)
      }
      const gained = Math.min(remaining, r.count)
      if (r.at >= from) period += gained
      remaining -= gained
    }
    const controlled = valid.find(
      (r) => r.exercise === 'Squat' && r.count >= r.target && r.quality >= 90 && r.invalid === 0,
    )
    if (controlled) credit(4, 2, 5, controlled.at)
    for (const i of d.done) {
      const at = d.doneAt?.[i] ?? d.at
      if (at >= from) period += 10
      if (i === 3 && (!d.recovery || d.practiced?.includes(i))) credit(3, 2, 10, at)
      if (i === 4 && (!d.recovery || d.practiced?.includes(i))) credit(2, 1, 10, at)
      if (i === 5) credit(6, d.recovery ? 0 : 1, 10, at)
      if (i === 7) credit(5, 0, 10, at)
    }
    const bonus=(d.opportunities??[]).filter(q=>q.status==='Earned'&&['Hourly','Rival'].includes(q.kind))
    for(const q of bonus)if(q.at!>=from)period+=q.xp
    return { at: d.at, xp: bonus.reduce((n,q)=>n+q.xp,0)+d.done.length * 10 + sessionXP(d), quests: d.done.length }
  })
  for (const [id, at] of Object.entries(p.lessons ?? {})) {
    credit(7, +id, lessonXP, at)
    if (at >= from) period += lessonXP
  }
  const base = (p.baseline??p.profile.experience) === 'Regular' ? 10 : 7
  const skills = definitions.map((def, i) => {
    const xp = totals[i].reduce((a, b) => a + b, 0)
    return {
      name: def.name,
      parts: totals[i],
      xp,
      recent: recent[i],
      level: ([0, 2, 3, 5, 6].includes(i) ? base : 1) + Math.floor(xp / attributeStep),
    }
  })
  // Preserve the five original campaign slots for frozen enemies and existing clients.
  const attributes = [0, 2, 3, 5, 6].map((i) => skills[i].level)
  const xp =
    daily.reduce((sum, d) => sum + d.xp, 0) +
    500 * (p.wins.length + p.trialWins.length) +
    lessonXP * Object.keys(p.lessons ?? {}).length
  const combatPower = 10 * skills.reduce((total, skill) => total + skill.level, 0)
  return { combatPower, attributes, xp, level: 1 + Math.floor(xp / 250), skills, period, daily }
}
export type Receipt = {
  xp: number
  record: boolean
  verifiedQuest: boolean
  gains: { name: string; amount: number; parts: (string | { name: string; amount: number })[] }[]
  before: number
  after: number
  scoreBefore: number
  scoreAfter: number
}
