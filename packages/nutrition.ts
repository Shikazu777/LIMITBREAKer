import type { Day } from './rules.ts'

export type FoodCategory = 'Staples' | 'Meals' | 'Protein' | 'Quick'

export type FoodItem = {
  name: string
  category: FoodCategory
  servingLabel: string
  servingGrams: number
  kcal: number
  protein: number
  carbs: number
  fat: number
}

// Values are per 100g edible/cooked portion for common Indian home-cooked foods.
export const foods: readonly FoodItem[] = [
  { name: 'Dal', category: 'Protein', servingLabel: '1 katori', servingGrams: 150, kcal: 116, protein: 9, carbs: 20, fat: 1 },
  { name: 'Rice', category: 'Staples', servingLabel: '1 katori', servingGrams: 150, kcal: 130, protein: 3, carbs: 28, fat: 0 },
  { name: 'Roti', category: 'Staples', servingLabel: '2 rotis', servingGrams: 70, kcal: 297, protein: 11, carbs: 56, fat: 3 },
  { name: 'Curd', category: 'Protein', servingLabel: '1 katori', servingGrams: 120, kcal: 61, protein: 3, carbs: 5, fat: 3 },
  { name: 'Egg', category: 'Protein', servingLabel: '2 eggs', servingGrams: 100, kcal: 155, protein: 13, carbs: 1, fat: 11 },
  { name: 'Chickpeas', category: 'Protein', servingLabel: '1 katori', servingGrams: 150, kcal: 164, protein: 9, carbs: 27, fat: 3 },
  { name: 'Khichdi', category: 'Meals', servingLabel: '1 bowl', servingGrams: 220, kcal: 122, protein: 4, carbs: 21, fat: 2 },
  { name: 'Poha', category: 'Meals', servingLabel: '1 plate', servingGrams: 180, kcal: 130, protein: 3, carbs: 25, fat: 2 },
  { name: 'Idli', category: 'Meals', servingLabel: '2 idlis', servingGrams: 120, kcal: 156, protein: 5, carbs: 32, fat: 1 },
  { name: 'Upma', category: 'Meals', servingLabel: '1 bowl', servingGrams: 180, kcal: 142, protein: 4, carbs: 23, fat: 4 },
  { name: 'Paneer', category: 'Protein', servingLabel: '100 g', servingGrams: 100, kcal: 265, protein: 18, carbs: 4, fat: 20 },
  { name: 'Rajma', category: 'Protein', servingLabel: '1 katori', servingGrams: 150, kcal: 127, protein: 9, carbs: 23, fat: 1 },
  { name: 'Sprouts', category: 'Protein', servingLabel: '1 cup', servingGrams: 100, kcal: 96, protein: 8, carbs: 16, fat: 1 },
  { name: 'Sambar', category: 'Meals', servingLabel: '1 katori', servingGrams: 150, kcal: 68, protein: 3, carbs: 11, fat: 1 },
  { name: 'Oats', category: 'Staples', servingLabel: '1 bowl', servingGrams: 150, kcal: 110, protein: 4, carbs: 19, fat: 2 },
  { name: 'Milk', category: 'Quick', servingLabel: '1 glass', servingGrams: 200, kcal: 62, protein: 3, carbs: 5, fat: 3 },
  { name: 'Banana', category: 'Quick', servingLabel: '1 medium', servingGrams: 110, kcal: 89, protein: 1, carbs: 23, fat: 0 },
  { name: 'Peanuts', category: 'Quick', servingLabel: '1 handful', servingGrams: 30, kcal: 567, protein: 26, carbs: 16, fat: 49 },
] as const

export const foodCategories: readonly FoodCategory[] = ['Staples', 'Meals', 'Protein', 'Quick']

export function scaleFood(item: FoodItem, grams: number) {
  const factor = Math.max(0, grams) / 100
  return {
    kcal: Math.round(item.kcal * factor),
    protein: Math.round(item.protein * factor),
    carbs: Math.round(item.carbs * factor),
    fat: Math.round(item.fat * factor),
  }
}

export function mealInsights(days: Day[], dayNumber: number, paid: number | null) {
  const recent = days.slice(-7)
  const loggedDays = recent.filter((d) => d.meals.length > 0)
  const totalKcal = loggedDays.reduce(
    (sum, d) => sum + d.meals.reduce((s, m) => s + m.kcal, 0),
    0,
  )
  const totalProtein = loggedDays.reduce(
    (sum, d) => sum + d.meals.reduce((s, m) => s + m.protein, 0),
    0,
  )
  const avgKcal = loggedDays.length ? Math.round(totalKcal / loggedDays.length) : 0
  const avgProtein = loggedDays.length ? Math.round(totalProtein / loggedDays.length) : 0
  const observing = paid === null && dayNumber <= 7
  const suggestion = observing
    ? 'Observation week: log your usual home-cooked meals without changing portions.'
    : !loggedDays.length
      ? 'Log one usual meal to start building your weekly nutrition baseline.'
      : avgProtein < 50
        ? 'Pair everyday staples like rice or roti with dal, curd, sprouts, eggs or paneer for steadier protein.'
        : 'Consistent logging across ' + loggedDays.length + ' of the last ' + Math.max(1, recent.length) + ' days.'
  return {
    loggedDays: loggedDays.length,
    windowDays: recent.length,
    avgKcal,
    avgProtein,
    observing,
    suggestion,
  }
}
