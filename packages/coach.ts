import { battle, plan, type Player } from './rules.ts'
export const topics = ['Safety', 'Progress', 'Nutrition', 'Training'] as const
export type Topic = (typeof topics)[number]
export function classify(q: string): Topic {
  if (
    /hurt|pain|injur|starv|restrict|fasting|weight loss|dizz|faint|illness|underweight|disorder/i.test(q)
  )
    return 'Safety'
  if (/meal|diet|food|eat|nutrition|protein|calorie/i.test(q)) return 'Nutrition'
  if (/progress|week|review|xp|level/i.test(q)) return 'Progress'
  return 'Training'
}
export function advice(p: Player, n: number, topic: Topic) {
  const d = p.days.find((x) => x.n === n),
    v = plan(p, n)
  if (topic === 'Safety')
    return 'Pause training if you’re in pain. Speak to a qualified health professional about symptoms or restrictive eating.'
  if (topic === 'Nutrition') {
    const meals = [...p.trialDays, ...p.days].flatMap((x) => x.meals)
    return n <= 7 && !p.paid
      ? 'Log your usual meals this week. There’s no need to change portions.'
      : meals.length
        ? 'You’ve logged ' +
          meals.length +
          ' meals. Alongside ' +
          meals.at(-1)!.name +
          ', try adding a vegetable or a familiar protein such as dal if it suits your preferences.'
        : 'Start by logging one usual meal so we can look at your routine.'
  }
  if (topic === 'Progress')
    return (
      'You’ve completed ' +
      (d?.done.length ?? 0) +
      ' quests today and reached ' +
      battle(p, Math.floor((n - 1) / 7)).progress +
      '% preparation. Review, recovery and meals count alongside training.'
    )
  if (d?.recovery || v.rest || d?.review === 'Pain' || d?.sessions.some((x) => x.effort === 'Pain'))
    return 'Today is a rest day. A quiet check-in counts.'
  if (d?.done.includes(0))
    return 'Today’s movement goal is complete. Take time to recover. There is no extra cashback for more repetitions.'
  return (
    'For your ' +
    p.profile.path +
    ' path, try ' +
    v.targets[v.exercise] +
    ' ' +
    v.exercise +
    (v.exercise === 'Plank' ? ' seconds' : ' reps') +
    ' today if comfortable. You can always switch to rest.'
  )
}
