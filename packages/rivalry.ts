import { focusFor } from './characters.ts'
import { plan, type Player } from './rules.ts'
import { eligible, library } from './library.ts'
export const muscles = [
  'Chest',
  'Front deltoids',
  'Lateral deltoids',
  'Rear deltoids',
  'Biceps',
  'Triceps',
  'Forearms',
  'Abdominals',
  'Obliques',
  'Trapezius',
  'Latissimus dorsi',
  'Lower back',
  'Glutes',
  'Quadriceps',
  'Hamstrings',
  'Calves',
]
export const levels = ['Foundation', 'Moderate', 'Advanced']
export function compatible(p: Player, n: number, id: string) {
  const ids = p.activeRivals ?? [],
    candidate = focusFor(id) ?? p.custom?.find((x) => x.id === id)
  const a = p.profile.assessment,
    t = plan(p, n)
  const overlap = ids.some(
    (x) => (focusFor(x) ?? p.custom?.find((y) => y.id === x))?.exercise === candidate?.exercise,
  )
  const custom = p.custom?.find((x) => x.id === id)
  if (!candidate) return 'Unknown rival.'
  if (ids.includes(id)) return 'Already active.'
  if (ids.length >= 2) return 'Deactivate a rival first. Two is the limit.'
  if (t.rest || t.light || p.days.find((x) => x.n === n)?.sessions.some((x) => x.effort === 'Hard'))
    return 'Recover before adding training.'
  if (custom) {
    const entry = library.find((x) => x.name === custom.preferred)
    if (!entry || !eligible(entry, a))
      return 'Your equipment or experience does not match this exercise.'
    if (custom.difficulty === 'Advanced' && a?.experience !== 'Advanced')
      return 'Advanced experience required.'
  }
  if (
    ids.length &&
    ((a?.minutes ?? 25) < 25 || (overlap && (p.profile.experience === 'New' || (a?.minutes ?? 25) < 35)))
  )
    return 'Allow more time or choose a complementary focus to protect recovery.'
  if ((p.days.find((d) => d.n === n)?.sessions.length ?? 0) >= 6)
    return 'Daily load is high. Reassess tomorrow.'
  return ''
}
