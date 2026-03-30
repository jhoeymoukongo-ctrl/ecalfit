export type Goal = 'weight_loss' | 'maintenance' | 'muscle_gain'
export type Gender = 'male' | 'female'
export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'
export type WeightUnit = 'kg' | 'lbs'
export type ScanMode = 'photo' | 'text' | 'barcode' | 'voice'

export interface UserProfile {
  name: string
  age: number
  gender: Gender
  weightKg: number
  heightCm: number
  targetWeightKg: number
  goal: Goal
  dailyCalories: number
  unit: WeightUnit
  onboardingCompleted: boolean
}

export interface FoodEntry {
  id: string
  date: string
  dishName: string
  mealType: MealType
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  portionMultiplier: number
  confidence: number
  ingredients: string[]
  timestamp: string
}

export interface DailyTotals {
  calories: number
  proteinG: number
  carbsG: number
  fatG: number
}

export interface ClaudeAnalysisResult {
  dish_name: string
  estimated_weight_g: number
  calories: number
  protein_g: number
  carbs_g: number
  fat_g: number
  fiber_g: number
  confidence: number
  ingredients: string[]
  meal_type: MealType
  error?: string
}

export interface Badge {
  id: string
  name: string
  emoji: string
  description: string
  unlockedAt: string | null
}

export interface Recipe {
  id: string
  name: string
  emoji: string
  calories: number
  prepTimeMin: number
  proteinG: number
  carbsG: number
  fatG: number
  categories: string[]
  ingredients: string[]
}
