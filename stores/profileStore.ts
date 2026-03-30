import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { UserProfile, Goal } from '@/lib/types'
import { calculateTDEE } from '@/lib/tdee'

interface ProfileStore {
  profile: UserProfile | null
  setProfile: (profile: UserProfile) => void
  updateGoal: (goal: Goal) => void
  clearProfile: () => void
}

export const useProfileStore = create<ProfileStore>()(
  persist(
    (set, get) => ({
      profile: null,

      setProfile: (profile) => set({ profile }),

      updateGoal: (goal) => {
        const p = get().profile
        if (!p) return
        const dailyCalories = calculateTDEE({ ...p, goal })
        set({ profile: { ...p, goal, dailyCalories } })
      },

      clearProfile: () => set({ profile: null }),
    }),
    { name: 'ecalfit-profile' }
  )
)
