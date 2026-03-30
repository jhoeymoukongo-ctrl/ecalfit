import { Gender, Goal, UserProfile } from './types'

export function calculateTDEE(profile: UserProfile): number {
  const { gender, weightKg, heightCm, age, goal } = profile

  const bmr =
    gender === 'female'
      ? 447.6 + 9.25 * weightKg + 3.1 * heightCm - 4.33 * age
      : 88.4 + 13.4 * weightKg + 4.8 * heightCm - 5.68 * age

  const tdee = bmr * 1.375

  const adjustments: Record<Goal, number> = {
    weight_loss: -300,
    maintenance: 0,
    muscle_gain: +300,
  }

  return Math.max(1200, Math.round(tdee + adjustments[goal]))
}

export function calculateMacroTargets(
  dailyCalories: number,
  goal: Goal
): { protein: number; carbs: number; fat: number } {
  const ratios: Record<Goal, { protein: number; carbs: number; fat: number }> = {
    weight_loss: { protein: 0.4, carbs: 0.3, fat: 0.3 },
    maintenance: { protein: 0.3, carbs: 0.4, fat: 0.3 },
    muscle_gain: { protein: 0.35, carbs: 0.45, fat: 0.2 },
  }
  const r = ratios[goal]
  return {
    protein: Math.round((dailyCalories * r.protein) / 4),
    carbs: Math.round((dailyCalories * r.carbs) / 4),
    fat: Math.round((dailyCalories * r.fat) / 9),
  }
}

export const GOAL_LABELS: Record<Goal, string> = {
  weight_loss: 'Perte de poids',
  maintenance: 'Maintien',
  muscle_gain: 'Prise de masse',
}

export const GOAL_EMOJIS: Record<Goal, string> = {
  weight_loss: '🔥',
  maintenance: '⚖️',
  muscle_gain: '💪',
}

export const MEAL_EMOJIS: Record<string, string> = {
  breakfast: '🍳',
  lunch: '🥗',
  dinner: '🍽️',
  snack: '🍎',
}

export const MEAL_LABELS: Record<string, string> = {
  breakfast: 'Petit-déjeuner',
  lunch: 'Déjeuner',
  dinner: 'Dîner',
  snack: 'Snacks',
}
