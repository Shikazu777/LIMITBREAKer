import type { Profile } from './rules.ts'
export const objectives = [
  'General fitness',
  'Fat loss',
  'Muscle building',
  'Strength development',
  'Body recomposition',
  'Endurance',
  'Athletic performance',
  'Calisthenics mastery',
]
export const equipment = [
  'None',
  'Resistance bands',
  'Dumbbells',
  'Pull-up bar',
  'Home gym',
  'Commercial gym',
]
export const experience = ['Never', 'Occasionally', 'Beginner', 'Intermediate', 'Advanced']
export const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
export const activity = ['Low', 'Moderate', 'Active']
export const diets = ['Flexible', 'Vegetarian', 'Non-vegetarian', 'Vegan']
export const methods = [
  'Calisthenics',
  'Resistance training',
  'Weight training',
  'Hybrid',
  'Functional',
  'Endurance',
  'Mobility',
  'Intervals',
  'Low impact',
]
export const initialAssessment = {
  units: 'Metric',
  height: 170,
  weight: 70,
  target: 70,
  limitations: '',
  injuries: '',
  activity: activity[0],
  experience: experience[0],
  gear: ['None'],
  preferred: 8,
  minutes: 25,
  recovery: ['Wednesday'],
  allergies: '',
  restrictions: '',
  mealTimes: '08:00, 13:00, 19:00',
  meals: 3,
  cooking: 'Sometimes',
  budget: 200,
}
export type Assessment = typeof initialAssessment
export function method(a: Assessment, goal: string, limited: boolean) {
  if (limited) return methods[6]
  if (a.injuries || (a.activity === 'Low' && a.experience === 'Never')) return methods[8]
  if (goal === 'Endurance') return methods[5]
  if (goal === 'Athletic performance')
    return a.experience === 'Advanced' && a.activity === 'Active' ? methods[7] : methods[4]
  if (goal === 'Calisthenics mastery') return methods[0]
  if (a.gear.some((x) => ['Dumbbells', 'Home gym', 'Commercial gym'].includes(x)))
    return ['Strength development', 'Muscle building'].includes(goal) ? methods[2] : methods[3]
  return a.gear.includes('Resistance bands') ? methods[1] : methods[0]
}
export function nutrition(a: Assessment, age: number, goal: string) {
  // Rough adult maintenance estimate with midpoint intercept. No deficit for low weight.
  const maintenance =
    (10 * a.weight + 6.25 * a.height - 5 * age - 78) * [1.3, 1.45, 1.6][activity.indexOf(a.activity)]
  const bmi = a.weight / (a.height / 100) ** 2
  const delta =
    goal === 'Fat loss' && bmi >= 25 && a.target < a.weight
      ? -150
      : goal === 'Muscle building' && a.target > a.weight
        ? 150
        : 0
  const kcal = Math.round(Math.min(4500, Math.max(1800, maintenance + delta)) / 10) * 10
  const protein = Math.min(
    Math.round((kcal * 0.27) / 4),
    Math.round(a.weight * (goal === 'Muscle building' ? 1.5 : 1.2)),
  )
  const fat = Math.round((kcal * 0.3) / 9)
  return { kcal, protein, fat, carbs: Math.round((kcal - protein * 4 - fat * 9) / 4) }
}
export function suggestion(p: Profile, logged: number, avgProtein = 0) {
  const a = p.assessment
  if (!a) return 'Choose meals you enjoy and can prepare regularly.'
  if (a.allergies || a.restrictions)
    return 'Check labels and ingredients against your restrictions with a qualified professional before choosing meals.'
  const protein =
    p.diet === 'Non-vegetarian' && a.budget >= 250
      ? 'chicken or lentils'
      : p.diet === 'Vegetarian' && a.budget >= 200
        ? 'paneer or dal'
        : 'chickpeas or dal'
  const context =
    avgProtein > 0 && avgProtein < (p.nutritionGoals?.protein ?? 0)
      ? 'Logged protein is below your daily goal. '
      : p.goal === 'Endurance'
        ? 'Include a carbohydrate source for endurance work. '
        : ''
  return (
    context +
    (logged >= a.meals ? 'For tomorrow, ' : 'For your next meal, ') +
    (a.cooking === 'Never' ? 'look for ' : 'try ') +
    protein +
    ' with ' +
    (a.budget < 200 ? 'rice and seasonal vegetables.' : 'whole grains and vegetables.')
  )
}
