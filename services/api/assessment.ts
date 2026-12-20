import {
  type Assessment,
  objectives,
  activity,
  equipment,
  experience,
  weekdays,
  diets,
  method,
  nutrition,
} from '../../packages/programme.ts'
import type { Profile } from '../../packages/rules.ts'
import { guard } from './store.ts'
import { z } from 'zod'
const note = z.string().trim().max(160)
const assessment = z.object({
  units: z.enum(['Metric', 'Imperial']),
  height: z.number().min(100).max(250),
  weight: z.number().min(30).max(350),
  target: z.number().min(30).max(350),
  limitations: note,
  injuries: note,
  activity: z.enum(activity),
  experience: z.enum(experience),
  gear: z.array(z.enum(equipment)).min(1).max(5),
  preferred: z.int().min(0).max(23),
  minutes: z.int().min(5).max(120),
  recovery: z.array(z.enum(weekdays)).min(1).max(7),
  allergies: note,
  restrictions: note,
  mealTimes: note.min(1),
  meals: z.int().min(1).max(8),
  cooking: z.enum(['Often', 'Sometimes', 'Never']),
  budget: z.int().min(0).max(50000),
})
export function applyAssessment(profile: Profile, input: unknown) {
  const check = assessment.safeParse(input)
  guard(check.success, 'Check your measurements, equipment, recovery days and meal details.')
  const a: Assessment = check.data
  guard(!a.gear.includes('None') || a.gear.length === 1)
  guard(objectives.includes(profile.goal) && diets.includes(profile.diet))
  guard(
    a.preferred >= profile.wake &&
      a.preferred < profile.sleep &&
      (a.preferred < profile.quietStart || a.preferred >= profile.quietEnd),
    'Choose a training hour outside sleep and work.',
  )
  profile.assessment = a
  profile.limited ||= !!a.limitations
  profile.experience = experience.indexOf(a.experience) >= 3 ? 'Regular' : 'New'
  profile.method = method(a, profile.goal, profile.limited)
  profile.nutritionGoals = nutrition(a, profile.age, profile.goal)
}
