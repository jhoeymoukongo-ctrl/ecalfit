'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ClaudeAnalysisResult } from '@/lib/types'
import { useFoodLogStore } from '@/stores/foodLogStore'
import { useGamificationStore } from '@/stores/gamificationStore'
import { useProfileStore } from '@/stores/profileStore'
import { useToastStore } from '@/stores/toastStore'
import { ConfidenceBadge } from '@/components/ui/ConfidenceBadge'
import { PortionSlider } from '@/components/ui/PortionSlider'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { SecondaryButton } from '@/components/ui/SecondaryButton'
import { MEAL_EMOJIS, MEAL_LABELS } from '@/lib/tdee'

export default function ResultPage() {
  const router = useRouter()
  const [result, setResult] = useState<ClaudeAnalysisResult | null>(null)
  const [portion, setPortion] = useState(1)
  const { addEntry, entries, getDailyTotals } = useFoodLogStore()
  const { updateOnFoodAdded } = useGamificationStore()
  const profile = useProfileStore((s) => s.profile)
  const showToast = useToastStore((s) => s.showToast)

  useEffect(() => {
    const raw = sessionStorage.getItem('scanResult')
    if (raw) {
      try { setResult(JSON.parse(raw)) } catch { router.replace('/scan') }
    } else {
      router.replace('/scan')
    }
  }, [router])

  if (!result) return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center">
      <div className="w-8 h-1 rounded-full animate-pulse" style={{ backgroundColor: '#3C3489' }} />
    </div>
  )

  const cal  = Math.round(result.calories  * portion)
  const prot = Math.round(result.protein_g * portion)
  const carb = Math.round(result.carbs_g   * portion)
  const fat  = Math.round(result.fat_g     * portion)
  const fiber = Math.round(result.fiber_g  * portion)
  const emoji = MEAL_EMOJIS[result.meal_type] || '🍽️'

  function handleAdd() {
    const today = new Date().toISOString().split('T')[0]
    addEntry({
      date: today,
      dishName: result!.dish_name,
      mealType: result!.meal_type,
      calories: result!.calories,
      proteinG: result!.protein_g,
      carbsG: result!.carbs_g,
      fatG: result!.fat_g,
      fiberG: result!.fiber_g,
      portionMultiplier: portion,
      confidence: result!.confidence,
      ingredients: result!.ingredients,
    })
    const totalEntries = entries.length + 1
    const todayTotals = getDailyTotals(today)
    updateOnFoodAdded(
      totalEntries,
      todayTotals.calories + result!.calories * portion,
      profile?.dailyCalories ?? 2000
    )
    sessionStorage.removeItem('scanResult')
    showToast('Repas ajouté au journal ! ✓', 'success')
    router.push('/dashboard')
  }

  return (
    <main className="min-h-screen bg-app-bg pb-36">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500"
        >
          ← Retour
        </button>

        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-3 mb-4">
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-4xl flex-shrink-0"
              style={{ backgroundColor: '#EDE9FE' }}
            >
              {emoji}
            </div>
            <div>
              <h1 className="text-xl font-black leading-tight" style={{ color: '#1A1A2E' }}>
                {result.dish_name}
              </h1>
              <p className="text-xs text-gray-400 mt-0.5 capitalize">
                {MEAL_LABELS[result.meal_type]}
              </p>
            </div>
          </div>
          <ConfidenceBadge confidence={result.confidence} />
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
          <p className="text-xs text-gray-500 mb-1">Calories</p>
          <p className="text-5xl font-black" style={{ color: '#3C3489' }}>{cal}</p>
          <p className="text-sm text-gray-500">kcal</p>
        </div>

        <div className="flex gap-3">
          {[
            { label: 'Protéines', value: prot, color: '#EF4444', bg: '#FEF2F2' },
            { label: 'Glucides',  value: carb, color: '#F59E0B', bg: '#FFFBEB' },
            { label: 'Lipides',   value: fat,  color: '#1D9E75', bg: '#ECFDF5' },
            { label: 'Fibres',    value: fiber, color: '#6B7280', bg: '#F3F4F6' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className="flex-1 rounded-2xl p-3 text-center shadow-sm" style={{ backgroundColor: bg }}>
              <p className="text-lg font-black" style={{ color }}>{value}g</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        <PortionSlider value={portion} onChange={setPortion} />

        {result.ingredients.length > 0 && (
          <div className="bg-white rounded-2xl p-4 shadow-sm">
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
              Ingrédients détectés
            </p>
            <div className="flex flex-wrap gap-2">
              {result.ingredients.map((ing) => (
                <span
                  key={ing}
                  className="px-3 py-1 rounded-full text-xs"
                  style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                >
                  {ing}
                </span>
              ))}
            </div>
          </div>
        )}

        {result.confidence < 0.5 && (
          <div className="rounded-2xl p-3 text-sm" style={{ backgroundColor: '#FEF2F2', color: '#EF4444' }}>
            ⚠️ La précision est faible. Vérifie les valeurs avant d'ajouter.
          </div>
        )}

        <div
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4 space-y-3"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}
        >
          <div className="max-w-[430px] mx-auto space-y-3">
            <PrimaryButton onClick={handleAdd}>
              ✓ Ajouter au journal
            </PrimaryButton>
            <SecondaryButton onClick={() => router.replace('/scan')}>
              Réessayer
            </SecondaryButton>
          </div>
        </div>
      </div>
    </main>
  )
}
