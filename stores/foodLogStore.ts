import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { FoodEntry, DailyTotals } from '@/lib/types'

interface FoodLogStore {
  entries: FoodEntry[]
  addEntry: (entry: Omit<FoodEntry, 'id' | 'timestamp'>) => void
  removeEntry: (id: string) => void
  getEntriesForDate: (date: string) => FoodEntry[]
  getDailyTotals: (date: string) => DailyTotals
  getLast7DaysTotals: () => { date: string; calories: number }[]
}

export const useFoodLogStore = create<FoodLogStore>()(
  persist(
    (set, get) => ({
      entries: [],

      addEntry: (entry) => {
        const newEntry: FoodEntry = {
          ...entry,
          id: crypto.randomUUID(),
          timestamp: new Date().toISOString(),
        }
        set((state) => ({ entries: [...state.entries, newEntry] }))
      },

      removeEntry: (id) =>
        set((state) => ({
          entries: state.entries.filter((e) => e.id !== id),
        })),

      getEntriesForDate: (date) =>
        get().entries.filter((e) => e.date === date),

      getDailyTotals: (date) => {
        const entries = get().getEntriesForDate(date)
        return entries.reduce<DailyTotals>(
          (acc, e) => ({
            calories: acc.calories + e.calories * e.portionMultiplier,
            proteinG: acc.proteinG + e.proteinG * e.portionMultiplier,
            carbsG: acc.carbsG + e.carbsG * e.portionMultiplier,
            fatG: acc.fatG + e.fatG * e.portionMultiplier,
          }),
          { calories: 0, proteinG: 0, carbsG: 0, fatG: 0 }
        )
      },

      getLast7DaysTotals: () => {
        return Array.from({ length: 7 }, (_, i) => {
          const date = new Date()
          date.setDate(date.getDate() - (6 - i))
          const dateStr = date.toISOString().split('T')[0]
          const totals = get().getDailyTotals(dateStr)
          return { date: dateStr, calories: Math.round(totals.calories) }
        })
      },
    }),
    { name: 'ecalfit-foodlog' }
  )
)
