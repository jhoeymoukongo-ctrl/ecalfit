import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { Badge } from '@/lib/types'

const INITIAL_BADGES: Badge[] = [
  { id: 'first_scan',   name: 'Premier scan',    emoji: '🎯', description: 'Ton premier scan réussi !',    unlockedAt: null },
  { id: 'five_scans',   name: '5 scans',          emoji: '📸', description: '5 scans effectués',           unlockedAt: null },
  { id: 'streak_3',     name: 'Streak 3 jours',   emoji: '🔥', description: '3 jours consécutifs de logs', unlockedAt: null },
  { id: 'streak_7',     name: 'Streak 7 jours',   emoji: '🏆', description: '7 jours consécutifs !',       unlockedAt: null },
  { id: 'goal_reached', name: 'Objectif atteint', emoji: '💪', description: "Calories dans l'objectif",    unlockedAt: null },
  { id: 'ten_meals',    name: '10 repas',          emoji: '🥗', description: '10 repas ajoutés au total',   unlockedAt: null },
  { id: 'fifty_meals',  name: '50 repas',          emoji: '📊', description: '50 repas — tu es un pro !',   unlockedAt: null },
]

interface GamificationStore {
  badges: Badge[]
  currentStreak: number
  longestStreak: number
  lastLogDate: string | null
  dailySteps: number
  newlyUnlockedBadge: Badge | null
  updateOnFoodAdded: (totalEntries: number, todayCalories: number, target: number) => void
  setSteps: (steps: number) => void
  clearNewBadge: () => void
}

export const useGamificationStore = create<GamificationStore>()(
  persist(
    (set, get) => ({
      badges: INITIAL_BADGES,
      currentStreak: 0,
      longestStreak: 0,
      lastLogDate: null,
      dailySteps: 0,
      newlyUnlockedBadge: null,

      updateOnFoodAdded: (totalEntries, todayCalories, target) => {
        const today = new Date().toISOString().split('T')[0]
        const { lastLogDate, currentStreak } = get()

        let newStreak = currentStreak
        if (lastLogDate !== today) {
          const yesterday = new Date()
          yesterday.setDate(yesterday.getDate() - 1)
          const yesterdayStr = yesterday.toISOString().split('T')[0]
          newStreak = lastLogDate === yesterdayStr ? currentStreak + 1 : 1
        }

        const checks: Record<string, boolean> = {
          first_scan:   totalEntries >= 1,
          five_scans:   totalEntries >= 5,
          streak_3:     newStreak >= 3,
          streak_7:     newStreak >= 7,
          goal_reached: todayCalories > 0 && todayCalories <= target,
          ten_meals:    totalEntries >= 10,
          fifty_meals:  totalEntries >= 50,
        }

        let newlyUnlocked: Badge | null = null
        const updatedBadges = get().badges.map((b) => {
          if (!b.unlockedAt && checks[b.id]) {
            const unlocked = { ...b, unlockedAt: new Date().toISOString() }
            if (!newlyUnlocked) newlyUnlocked = unlocked
            return unlocked
          }
          return b
        })

        set({
          badges: updatedBadges,
          currentStreak: newStreak,
          longestStreak: Math.max(get().longestStreak, newStreak),
          lastLogDate: today,
          newlyUnlockedBadge: newlyUnlocked,
        })
      },

      setSteps: (steps) => set({ dailySteps: steps }),
      clearNewBadge: () => set({ newlyUnlockedBadge: null }),
    }),
    { name: 'ecalfit-gamification' }
  )
)
