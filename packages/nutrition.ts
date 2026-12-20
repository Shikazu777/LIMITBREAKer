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
  {
    name: 'Dal',
    category: 'Protein',
    servingLabel: '1 katori',
    servingGrams: 150,
    kcal: 116,
    protein: 9,
    carbs: 20,
    fat: 1,
  },
  {
    name: 'Rice',
    category: 'Staples',
    servingLabel: '1 katori',
    servingGrams: 150,
    kcal: 130,
    protein: 3,
    carbs: 28,
    fat: 0,
  },
  {
    name: 'Roti',
    category: 'Staples',
    servingLabel: '2 rotis',
    servingGrams: 70,
    kcal: 297,
    protein: 11,
    carbs: 56,
    fat: 3,
  },
  {
    name: 'Curd',
    category: 'Protein',
    servingLabel: '1 katori',
    servingGrams: 120,
    kcal: 61,
    protein: 3,
    carbs: 5,
    fat: 3,
  },
  {
    name: 'Egg',
    category: 'Protein',
    servingLabel: '2 eggs',
    servingGrams: 100,
    kcal: 155,
    protein: 13,
    carbs: 1,
    fat: 11,
  },
  {
    name: 'Chickpeas',
    category: 'Protein',
    servingLabel: '1 katori',
    servingGrams: 150,
    kcal: 164,
    protein: 9,
    carbs: 27,
    fat: 3,
  },
  {
    name: 'Khichdi',
    category: 'Meals',
    servingLabel: '1 bowl',
    servingGrams: 220,
    kcal: 122,
    protein: 4,
    carbs: 21,
    fat: 2,
  },
  {
    name: 'Poha',
    category: 'Meals',
    servingLabel: '1 plate',
    servingGrams: 180,
    kcal: 130,
    protein: 3,
    carbs: 25,
    fat: 2,
  },
  {
    name: 'Idli',
    category: 'Meals',
    servingLabel: '2 idlis',
    servingGrams: 120,
    kcal: 156,
    protein: 5,
    carbs: 32,
    fat: 1,
  },
  {
    name: 'Upma',
    category: 'Meals',
    servingLabel: '1 bowl',
    servingGrams: 180,
    kcal: 142,
    protein: 4,
    carbs: 23,
    fat: 4,
  },
  {
    name: 'Paneer',
    category: 'Protein',
    servingLabel: '100 g',
    servingGrams: 100,
    kcal: 265,
    protein: 18,
    carbs: 4,
    fat: 20,
  },
  {
    name: 'Rajma',
    category: 'Protein',
    servingLabel: '1 katori',
    servingGrams: 150,
    kcal: 127,
    protein: 9,
    carbs: 23,
    fat: 1,
  },
  {
    name: 'Sprouts',
    category: 'Protein',
    servingLabel: '1 cup',
    servingGrams: 100,
    kcal: 96,
    protein: 8,
    carbs: 16,
    fat: 1,
  },
  {
    name: 'Sambar',
    category: 'Meals',
    servingLabel: '1 katori',
    servingGrams: 150,
    kcal: 68,
    protein: 3,
    carbs: 11,
    fat: 1,
  },
  {
    name: 'Oats',
    category: 'Staples',
    servingLabel: '1 bowl',
    servingGrams: 150,
    kcal: 110,
    protein: 4,
    carbs: 19,
    fat: 2,
  },
  {
    name: 'Milk',
    category: 'Quick',
    servingLabel: '1 glass',
    servingGrams: 200,
    kcal: 62,
    protein: 3,
    carbs: 5,
    fat: 3,
  },
  {
    name: 'Banana',
    category: 'Quick',
    servingLabel: '1 medium',
    servingGrams: 110,
    kcal: 89,
    protein: 1,
    carbs: 23,
    fat: 0,
  },
  {
    name: 'Peanuts',
    category: 'Quick',
    servingLabel: '1 handful',
    servingGrams: 30,
    kcal: 567,
    protein: 26,
    carbs: 16,
    fat: 49,
  },
  {
    name: 'Dosa',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 168,
    protein: 4,
    carbs: 29,
    fat: 4,
  },
  {
    name: 'Chapati',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 297,
    protein: 11,
    carbs: 56,
    fat: 3,
  },
  {
    name: 'Chicken curry',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 165,
    protein: 16,
    carbs: 5,
    fat: 9,
  },
  {
    name: 'Biryani',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 185,
    protein: 8,
    carbs: 24,
    fat: 6,
  },
  {
    name: 'Vegetables',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 50,
    protein: 2,
    carbs: 9,
    fat: 1,
  },
  {
    name: 'Sandwich',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 240,
    protein: 10,
    carbs: 30,
    fat: 9,
  },
  {
    name: 'Apple',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 52,
    protein: 0,
    carbs: 14,
    fat: 0,
  },
  {
    name: 'Pasta',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 158,
    protein: 6,
    carbs: 31,
    fat: 1,
  },
  {
    name: 'Tofu',
    category: 'Meals',
    servingLabel: '1 portion',
    servingGrams: 150,
    kcal: 90,
    protein: 10,
    carbs: 2,
    fat: 5,
  },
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
  const totalKcal = loggedDays.reduce((sum, d) => sum + d.meals.reduce((s, m) => s + m.kcal, 0), 0)
  const totalProtein = loggedDays.reduce((sum, d) => sum + d.meals.reduce((s, m) => s + m.protein, 0), 0)
  const avgKcal = loggedDays.length ? Math.round(totalKcal / loggedDays.length) : 0
  const avgProtein = loggedDays.length ? Math.round(totalProtein / loggedDays.length) : 0
  const observing = paid === null && dayNumber <= 7
  const suggestion = observing
    ? 'Observation week: log your usual home-cooked meals without changing portions.'
    : !loggedDays.length
      ? 'Log one usual meal to start building your weekly nutrition baseline.'
      : avgProtein < 50
        ? 'Pair everyday staples like rice or roti with dal, curd, sprouts, eggs or paneer for steadier protein.'
        : 'Consistent logging across ' +
          loggedDays.length +
          ' of the last ' +
          Math.max(1, recent.length) +
          ' days.'
  return {
    loggedDays: loggedDays.length,
    windowDays: recent.length,
    avgKcal,
    avgProtein,
    observing,
    suggestion,
  }
}
// Approximate fibre (g), sugar (g) and sodium (mg) per 100 g for recipe estimates.
const extra: Record<string, number[]> = {
  Dal: [4, 1, 220],
  Rice: [0.4, 0.1, 1],
  Roti: [6, 1, 300],
  Curd: [0, 5, 46],
  Egg: [0, 1, 124],
  Chickpeas: [8, 5, 7],
  Khichdi: [2, 1, 220],
  Poha: [2, 2, 250],
  Idli: [1, 1, 300],
  Upma: [2, 1, 230],
  Paneer: [0, 1, 22],
  Rajma: [6, 1, 180],
  Sprouts: [2, 4, 6],
  Sambar: [3, 2, 310],
  Oats: [2, 1, 4],
  Milk: [0, 5, 43],
  Banana: [3, 12, 1],
  Peanuts: [9, 5, 18],
  Dosa: [2, 1, 300],
  Chapati: [6, 1, 300],
  'Chicken curry': [1, 2, 330],
  Biryani: [1, 2, 370],
  Vegetables: [3, 3, 45],
  Sandwich: [3, 5, 420],
  Apple: [2, 10, 1],
  Pasta: [2, 1, 6],
  Tofu: [1, 1, 7],
}
export function estimatePlate(items: { name: string; grams: number }[]) {
  return items.reduce(
    (sum, x) => {
      const food = foods.find((f) => f.name === x.name)!
      const m = scaleFood(food, x.grams),
        [f, s, n] = extra[x.name]
      return {
        portion: sum.portion + x.grams,
        kcal: sum.kcal + m.kcal,
        protein: sum.protein + m.protein,
        carbs: sum.carbs + m.carbs,
        fat: sum.fat + m.fat,
        fibre: sum.fibre + Math.round((f * x.grams) / 100),
        sugar: sum.sugar + Math.round((s * x.grams) / 100),
        sodium: sum.sodium + Math.round((n * x.grams) / 100),
      }
    },
    { portion: 0, kcal: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, sugar: 0, sodium: 0 },
  )
}
