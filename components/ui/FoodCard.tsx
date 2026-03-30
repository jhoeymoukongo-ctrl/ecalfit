'use client'

import { FoodEntry } from '@/lib/types'
import { MEAL_EMOJIS } from '@/lib/tdee'
import { Trash2 } from 'lucide-react'

interface FoodCardProps {
  entry: FoodEntry
  onDelete: (id: string) => void
}

export function FoodCard({ entry, onDelete }: FoodCardProps) {
  const totalCalories = Math.round(entry.calories * entry.portionMultiplier)
  const emoji = MEAL_EMOJIS[entry.mealType] || '🍽️'

  return (
    <div className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
        style={{ backgroundColor: '#EDE9FE' }}>
        {emoji}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm truncate" style={{ color: '#1A1A2E' }}>
          {entry.dishName}
        </p>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-gray-500">
            P {Math.round(entry.proteinG * entry.portionMultiplier)}g ·{' '}
            G {Math.round(entry.carbsG * entry.portionMultiplier)}g ·{' '}
            L {Math.round(entry.fatG * entry.portionMultiplier)}g
          </span>
        </div>
        {entry.portionMultiplier !== 1 && (
          <span className="text-xs text-gray-400">×{entry.portionMultiplier}</span>
        )}
      </div>
      <div className="flex flex-col items-end gap-1 flex-shrink-0">
        <span className="font-bold text-sm" style={{ color: '#3C3489' }}>
          {totalCalories} kcal
        </span>
        <button
          onClick={() => onDelete(entry.id)}
          className="p-1.5 rounded-lg hover:bg-red-50 active:scale-90 transition-all"
          aria-label="Supprimer"
        >
          <Trash2 size={16} color="#EF4444" />
        </button>
      </div>
    </div>
  )
}
