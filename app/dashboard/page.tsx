'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/stores/profileStore'
import { useFoodLogStore } from '@/stores/foodLogStore'
import { useGamificationStore } from '@/stores/gamificationStore'
import { useToastStore } from '@/stores/toastStore'
import { CalorieRing } from '@/components/ui/CalorieRing'
import { MacroPill } from '@/components/ui/MacroPill'
import { FoodCard } from '@/components/ui/FoodCard'
import { ScanButton } from '@/components/ui/ScanButton'
import { SecondaryButton } from '@/components/ui/SecondaryButton'
import { StepsCard } from '@/components/dashboard/StepsCard'
import { GamificationCard } from '@/components/dashboard/GamificationCard'
import { calculateMacroTargets, MEAL_LABELS } from '@/lib/tdee'
import { MealType } from '@/lib/types'

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export default function DashboardPage() {
  const router = useRouter()
  const profile = useProfileStore((s) => s.profile)
  const { getDailyTotals, getEntriesForDate, removeEntry } = useFoodLogStore()
  const { newlyUnlockedBadge, clearNewBadge } = useGamificationStore()
  const showToast = useToastStore((s) => s.showToast)

  const today = new Date().toISOString().split('T')[0]
  const totals = getDailyTotals(today)
  const entries = getEntriesForDate(today)

  useEffect(() => {
    if (!profile?.onboardingCompleted) {
      router.replace('/onboarding')
    }
  }, [profile, router])

  useEffect(() => {
    if (newlyUnlockedBadge) {
      showToast(`${newlyUnlockedBadge.emoji} ${newlyUnlockedBadge.name} débloqué !`, 'badge')
      clearNewBadge()
    }
  }, [newlyUnlockedBadge, clearNewBadge, showToast])

  if (!profile) return null

  const macros = calculateMacroTargets(profile.dailyCalories, profile.goal)

  const greeting = () => {
    const h = new Date().getHours()
    if (h < 12) return 'Bonjour'
    if (h < 18) return 'Bonne après-midi'
    return 'Bonsoir'
  }

  const dateLabel = new Date().toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long',
  })

  return (
    <main className="min-h-screen bg-app-bg pb-20">
      <div className="max-w-[430px] mx-auto px-4 py-6 space-y-5">
        {/* Header */}
        <div>
          <h1 className="text-2xl font-black" style={{ color: '#1A1A2E' }}>
            {greeting()}, {profile.name} 👋
          </h1>
          <p className="text-sm text-gray-400 capitalize mt-0.5">{dateLabel}</p>
        </div>

        {/* Calorie Ring */}
        <div className="bg-white rounded-3xl p-6 shadow-sm flex justify-center">
          <CalorieRing
            consumed={Math.round(totals.calories)}
            target={profile.dailyCalories}
          />
        </div>

        {/* Macros */}
        <div className="flex gap-3">
          <MacroPill type="protein" current={Math.round(totals.proteinG)} target={macros.protein} />
          <MacroPill type="carbs"   current={Math.round(totals.carbsG)}   target={macros.carbs}   />
          <MacroPill type="fat"     current={Math.round(totals.fatG)}      target={macros.fat}     />
        </div>

        {/* Steps */}
        <StepsCard />

        {/* Gamification */}
        <GamificationCard />

        {/* CTA */}
        <ScanButton onClick={() => router.push('/scan')} />

        <SecondaryButton onClick={() => router.push('/food-search')}>
          ＋ Ajouter manuellement
        </SecondaryButton>

        {/* Today's meals */}
        {entries.length > 0 && (
          <div className="space-y-4">
            <h2 className="font-bold text-lg" style={{ color: '#1A1A2E' }}>
              Repas du jour
            </h2>
            {MEAL_ORDER.map((mealType) => {
              const mealEntries = entries.filter((e) => e.mealType === mealType)
              if (!mealEntries.length) return null
              return (
                <div key={mealType}>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
                    {MEAL_LABELS[mealType]}
                  </p>
                  <div className="space-y-2">
                    {mealEntries.map((entry) => (
                      <FoodCard
                        key={entry.id}
                        entry={entry}
                        onDelete={(id) => {
                          removeEntry(id)
                          showToast('Repas supprimé', 'purple')
                        }}
                      />
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {entries.length === 0 && (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="text-sm text-gray-500">Aucun repas enregistré aujourd'hui</p>
            <p className="text-xs text-gray-400 mt-1">Scanne ton premier repas !</p>
          </div>
        )}
      </div>
    </main>
  )
}
