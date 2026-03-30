'use client'

import { useState } from 'react'
import { useFoodLogStore } from '@/stores/foodLogStore'
import { useProfileStore } from '@/stores/profileStore'
import { useToastStore } from '@/stores/toastStore'
import { WeeklyChart } from '@/components/ui/WeeklyChart'
import { FoodCard } from '@/components/ui/FoodCard'
import { MealType } from '@/lib/types'
import { MEAL_LABELS, MEAL_EMOJIS } from '@/lib/tdee'

const MEAL_ORDER: MealType[] = ['breakfast', 'lunch', 'dinner', 'snack']

function formatDate(date: Date): string {
  return date.toISOString().split('T')[0]
}

function getDateLabel(dateStr: string): string {
  const today = formatDate(new Date())
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = formatDate(yesterday)

  if (dateStr === today) return "Aujourd'hui"
  if (dateStr === yesterdayStr) return 'Hier'

  return new Date(dateStr + 'T12:00:00').toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  })
}

export default function JournalPage() {
  const [date, setDate] = useState(formatDate(new Date()))
  const profile = useProfileStore((s) => s.profile)
  const { getEntriesForDate, getDailyTotals, getLast7DaysTotals, removeEntry } = useFoodLogStore()
  const showToast = useToastStore((s) => s.showToast)

  const entries = getEntriesForDate(date)
  const totals = getDailyTotals(date)
  const weekData = getLast7DaysTotals()
  const target = profile?.dailyCalories ?? 2000

  function shiftDate(days: number) {
    const d = new Date(date + 'T12:00:00')
    d.setDate(d.getDate() + days)
    setDate(formatDate(d))
  }

  return (
    <main className="min-h-screen bg-app-bg pb-20">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-5">
        <h1 className="text-2xl font-black" style={{ color: '#1A1A2E' }}>Journal</h1>

        {/* Date nav */}
        <div className="flex items-center justify-between bg-white rounded-2xl px-4 py-3 shadow-sm">
          <button
            onClick={() => shiftDate(-1)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg active:scale-90 transition-transform"
            style={{ backgroundColor: '#F3F4F6' }}
          >
            ←
          </button>
          <p className="font-semibold text-sm capitalize" style={{ color: '#1A1A2E' }}>
            {getDateLabel(date)}
          </p>
          <button
            onClick={() => shiftDate(1)}
            className="w-10 h-10 rounded-xl flex items-center justify-center text-lg active:scale-90 transition-transform"
            style={{ backgroundColor: '#F3F4F6' }}
          >
            →
          </button>
        </div>

        {/* Weekly chart */}
        <WeeklyChart data={weekData} target={target} />

        {/* Day summary */}
        <div className="bg-white rounded-2xl p-4 shadow-sm">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
            Récapitulatif
          </p>
          <div className="flex gap-3">
            {[
              { label: 'Calories', value: `${Math.round(totals.calories)}`, unit: 'kcal', color: '#3C3489' },
              { label: 'Prot.', value: `${Math.round(totals.proteinG)}`, unit: 'g', color: '#EF4444' },
              { label: 'Gluc.', value: `${Math.round(totals.carbsG)}`, unit: 'g', color: '#F59E0B' },
              { label: 'Lip.', value: `${Math.round(totals.fatG)}`, unit: 'g', color: '#1D9E75' },
            ].map(({ label, value, unit, color }) => (
              <div key={label} className="flex-1 text-center">
                <p className="text-lg font-black" style={{ color }}>{value}</p>
                <p className="text-xs text-gray-500">{unit} {label}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Meals */}
        {entries.length > 0 ? (
          <div className="space-y-4">
            {MEAL_ORDER.map((mealType) => {
              const mealEntries = entries.filter((e) => e.mealType === mealType)
              if (!mealEntries.length) return null
              return (
                <div key={mealType}>
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-lg">{MEAL_EMOJIS[mealType]}</span>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                      {MEAL_LABELS[mealType]}
                    </p>
                  </div>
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
        ) : (
          <div className="text-center py-8">
            <p className="text-4xl mb-3">📋</p>
            <p className="text-sm text-gray-500">Aucun repas ce jour</p>
          </div>
        )}
      </div>
    </main>
  )
}
