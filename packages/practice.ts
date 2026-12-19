import type { Day } from './rules.ts'
export const sessionLimit = 8
export function sessionsToday(day?: Day) {
  return (day?.sessions.length ?? 0) + (day?.practice?.length ?? 0)
}
export function canTrain(rest: boolean, day?: Day) {
  return !rest && !day?.recovery && sessionsToday(day) < sessionLimit
}
// Guided movements never enter the camera evidence pipeline.
export const practice = [
  [
    'Wall push-up',
    'Chest • arms',
    'Stand a step away from a sturdy wall. Bend both elbows slowly, then press the wall away.',
  ],
  [
    'Bird dog',
    'Trunk • balance',
    'Start on hands and knees. Reach opposite arm and leg without twisting. Return gently and switch sides.',
  ],
  [
    'Glute bridge',
    'Hips • glutes',
    'Lie on your back with knees bent. Lift your hips without arching your back, then lower with control.',
  ],
  ['Calf raise', 'Calves • balance', 'Hold a sturdy support. Rise onto both forefeet and lower slowly.'],
  [
    'Chair stand',
    'Thighs • hips',
    'Use a sturdy chair against a wall. Press through your feet to stand, then sit down slowly.',
  ],
  [
    'Wall slide',
    'Shoulders • mobility',
    'Stand against a wall. Slide your forearms up only as far as feels comfortable, then lower.',
  ],
] as const
export type PracticeName = (typeof practice)[number][0]
export const suggestions: Record<string, PracticeName> = {
  Shadow: 'Bird dog',
  Assassin: 'Calf raise',
  Combat: 'Chair stand',
  Warrior: 'Wall push-up',
  Endurance: 'Glute bridge',
}
