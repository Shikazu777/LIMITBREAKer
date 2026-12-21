import type { Exercise } from './pose.ts'
import type { Day } from './rules.ts'

export const rivals = [
  {
    id: 'drive',
    voice: 'Blunt and precise',
    opening: 'Clean form first.',
    name: 'Upper-body drive',
    exercise: 'Push-up',
    cue: 'Let your shoulder blades move naturally. Stop if your shoulders hurt.',
  },
  {
    id: 'brace',
    voice: 'Quiet and deliberate',
    opening: 'One small step at a time.',
    name: 'Trunk stability',
    exercise: 'Plank',
    cue: 'Keep breathing normally. End the hold when your hips start to drop.',
  },
  {
    id: 'balance',
    voice: 'Resolute and disciplined',
    opening: 'Keep your promise to yourself.',
    name: 'Rotational control',
    exercise: 'Plank',
    cue: 'Keep your hips level and your ribs relaxed as you breathe.',
  },
  {
    id: 'stride',
    voice: 'Composed and concise',
    opening: 'Stay in control.',
    name: 'Leg control',
    exercise: 'Squat',
    cue: 'Let your knees follow your toes. Use a range that feels comfortable.',
  },
  {
    id: 'press',
    voice: 'Curious and competitive',
    opening: 'Notice what worked today.',
    name: 'Pressing control',
    exercise: 'Push-up',
    cue: 'Lower slowly with a steady trunk. Choose a comfortable depth.',
  },
  {
    id: 'posture',
    voice: 'Light and playful',
    opening: 'Even champions take breaks.',
    name: 'Shoulder stability',
    exercise: 'Plank',
    cue: 'Press the floor away gently and keep your neck relaxed.',
  },
  {
    id: 'base',
    voice: 'Earnest and patient',
    opening: 'Trust the work you can repeat.',
    name: 'Lower-body drive',
    exercise: 'Squat',
    cue: 'Keep both heels supported and stand evenly through both legs.',
  },
] as const satisfies readonly {
  id: string
  name: string
  voice: string
  opening: string
  exercise: Exercise
  cue: string
}[]
export type Focus = (typeof rivals)[number]
export const focusFor = (id: unknown) => rivals.find((x) => x.id === id)

// Compare distinct practice days. Never turn an old high count into a prescription.
export function comparison(days: Day[], exercise: Exercise) {
  const results = days.flatMap((d) => {
    const records = d.sessions.filter((r) => r.verified && r.exercise === exercise)
    if (!records.length) return []
    return [records.reduce((best, r) => (best.count >= r.count ? best : r))]
  })
  return { latest: results.at(-1), previous: results.at(-2) }
}

export const frequencies = ['Off', 'Milestones', 'Regular']
export type Message = { sequence: number; key: string; at: number; text: string; source: string }
export const tones = ['Supportive', 'Balanced', 'Strict'] as const
export type Tone = (typeof tones)[number]
export function greeting(focus: Focus, tone: Tone) {
  if (tone === 'Balanced') return focus.opening
  const lines: Record<Focus['id'], [string, string]> = {
    drive: ['You showed up. That counts.', 'Still weak. But you showed up.'],
    brace: ['Every small step adds up.', 'One step. No shortcuts.'],
    balance: ['Your promise is worth keeping.', 'Hold your line. Keep your word.'],
    stride: ['Take your time. Find your balance.', 'No wasted movement.'],
    press: ['You learn something with every rep.', 'Make every rep deliberate.'],
    posture: ['Relax your shoulders. You’ve got this.', 'Stay sharp. Keep control.'],
    base: ['Your patience is paying off.', 'Discipline starts with the basics.'],
  }
  return lines[focus.id][tone === 'Strict' ? 1 : 0]
}
export type Companion = {
  tone?: Tone
  rival: Focus['id'] | null

  frequency: string
  recent: Message[]
}
export const defaultCompanion = (): Companion => ({
  rival: null,

  frequency: 'Regular',
  recent: [],
})
