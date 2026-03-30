'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { OFFProduct } from '@/services/openFoodFacts'
import { useFoodLogStore } from '@/stores/foodLogStore'
import { useGamificationStore } from '@/stores/gamificationStore'
import { useProfileStore } from '@/stores/profileStore'
import { useToastStore } from '@/stores/toastStore'
import { PrimaryButton } from '@/components/ui/PrimaryButton'
import { MealType } from '@/lib/types'
import { MEAL_EMOJIS, MEAL_LABELS } from '@/lib/tdee'

const PRESETS = [50, 100, 150, 250, 400]
const MEAL_TYPES: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

export default function FoodDetailPage() {
  const router = useRouter()
  const [product, setProduct] = useState<OFFProduct | null>(null)
  const [portionG, setPortionG] = useState(100)
  const [count, setCount] = useState(1)
  const [mealType, setMealType] = useState<MealType>('lunch')
  const { addEntry, entries, getDailyTotals } = useFoodLogStore()
  const { updateOnFoodAdded } = useGamificationStore()
  const profile = useProfileStore((s) => s.profile)
  const showToast = useToastStore((s) => s.showToast)

  useEffect(() => {
    const raw = sessionStorage.getItem('foodDetailData')
    if (raw) {
      try { setProduct(JSON.parse(raw)) } catch { router.replace('/food-search') }
    } else {
      router.replace('/food-search')
    }
  }, [router])

  if (!product) return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center">
      <div className="w-8 h-1 rounded-full animate-pulse" style={{ backgroundColor: '#3C3489' }} />
    </div>
  )

  const mult = (portionG * count) / 100
  const cal  = Math.round(product.calories  * mult)
  const prot = Math.round(product.proteinG * mult * 10) / 10
  const carb = Math.round(product.carbsG   * mult * 10) / 10
  const fat  = Math.round(product.fatG     * mult * 10) / 10

  function handleAdd() {
    const today = new Date().toISOString().split('T')[0]
    addEntry({
      date: today,
      dishName: product!.name,
      mealType,
      calories: product!.calories,
      proteinG: product!.proteinG,
      carbsG: product!.carbsG,
      fatG: product!.fatG,
      fiberG: product!.fiberG,
      portionMultiplier: mult,
      confidence: 1,
      ingredients: [],
    })
    const totalEntries = entries.length + 1
    const todayTotals = getDailyTotals(today)
    updateOnFoodAdded(
      totalEntries,
      todayTotals.calories + cal,
      profile?.dailyCalories ?? 2000
    )
    sessionStorage.removeItem('foodDetailData')
    showToast('Aliment ajouté au journal ! ✓', 'success')
    router.push('/dashboard')
  }

  return (
    <main className="min-h-screen bg-app-bg pb-32">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-4">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-1.5 text-sm text-gray-500"
        >
          ← Retour
        </button>

        <div className="bg-white rounded-3xl p-6 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            {product.imageUrl ? (
              <div
                className="w-16 h-16 rounded-2xl bg-cover bg-center flex-shrink-0"
                style={{ backgroundImage: `url(${product.imageUrl})` }}
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl flex-shrink-0"
                style={{ backgroundColor: '#EDE9FE' }}>
                🍽️
              </div>
            )}
            <div>
              <h1 className="text-lg font-black leading-tight" style={{ color: '#1A1A2E' }}>
                {product.name}
              </h1>
              {product.brand && (
                <p className="text-xs text-gray-400">{product.brand}</p>
              )}
            </div>
          </div>
          <span
            className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold"
            style={{ backgroundColor: '#E8F7F1', color: '#1D9E75' }}
          >
            🌍 Open Food Facts
          </span>
        </div>

        {/* Donut + calories */}
        <div className="bg-white rounded-3xl p-6 shadow-sm text-center">
          <div className="relative w-28 h-28 mx-auto mb-3">
            <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
              <circle cx="60" cy="60" r="48" fill="none" stroke="#E5E7EB" strokeWidth="10" />
              <circle cx="60" cy="60" r="48" fill="none" stroke="#3C3489" strokeWidth="10"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 48}
                strokeDashoffset={0}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black" style={{ color: '#3C3489' }}>{cal}</span>
              <span className="text-xs text-gray-500">kcal</span>
            </div>
          </div>
          <p className="text-xs text-gray-400">pour {portionG}g × {count}</p>
        </div>

        {/* Macros */}
        <div className="flex gap-3">
          {[
            { label: 'Protéines', value: prot, color: '#EF4444', bg: '#FEF2F2' },
            { label: 'Glucides',  value: carb, color: '#F59E0B', bg: '#FFFBEB' },
            { label: 'Lipides',   value: fat,  color: '#1D9E75', bg: '#ECFDF5' },
          ].map(({ label, value, color, bg }) => (
            <div key={label} className="flex-1 rounded-2xl p-3 text-center shadow-sm" style={{ backgroundColor: bg }}>
              <p className="text-lg font-black" style={{ color }}>{value}g</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>

        {/* Portion */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>Taille portion</p>
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={portionG}
              onChange={(e) => setPortionG(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-24 h-12 px-3 rounded-xl border border-gray-200 text-center text-base font-bold outline-none focus:border-brand-purple"
            />
            <span className="text-sm text-gray-500">g</span>
            <div className="flex items-center gap-2 ml-auto">
              <button
                onClick={() => setCount(Math.max(1, count - 1))}
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold border border-gray-200"
              >
                −
              </button>
              <span className="font-bold text-lg w-8 text-center">{count}</span>
              <button
                onClick={() => setCount(count + 1)}
                className="w-10 h-10 rounded-xl flex items-center justify-center font-bold border border-gray-200"
              >
                +
              </button>
            </div>
          </div>
          <div className="flex gap-2">
            {PRESETS.map((g) => (
              <button
                key={g}
                onClick={() => setPortionG(g)}
                className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors"
                style={{
                  backgroundColor: portionG === g ? '#3C3489' : '#F3F4F6',
                  color: portionG === g ? '#FFFFFF' : '#6B7280',
                }}
              >
                {g}g
              </button>
            ))}
          </div>
        </div>

        {/* Meal type */}
        <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
          <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>Type de repas</p>
          <div className="grid grid-cols-2 gap-2">
            {MEAL_TYPES.map((mt) => (
              <button
                key={mt}
                onClick={() => setMealType(mt)}
                className="h-12 rounded-xl flex items-center justify-center gap-2 text-sm font-semibold transition-all border-2"
                style={{
                  borderColor: mealType === mt ? '#3C3489' : '#E5E7EB',
                  backgroundColor: mealType === mt ? '#EDE9FE' : '#FFFFFF',
                  color: mealType === mt ? '#3C3489' : '#6B7280',
                }}
              >
                <span>{MEAL_EMOJIS[mt]}</span>
                <span>{MEAL_LABELS[mt]}</span>
              </button>
            ))}
          </div>
        </div>

        <div
          className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-4 py-4"
          style={{ paddingBottom: 'max(env(safe-area-inset-bottom, 0px), 16px)' }}
        >
          <div className="max-w-[430px] mx-auto">
            <PrimaryButton onClick={handleAdd}>
              ✓ Ajouter au journal — {cal} kcal
            </PrimaryButton>
          </div>
        </div>
      </div>
    </main>
  )
}
