'use client'

import { useState } from 'react'
import { RECIPES } from '@/lib/recipes'
import { Recipe } from '@/lib/types'
import { useFoodLogStore } from '@/stores/foodLogStore'
import { useToastStore } from '@/stores/toastStore'

const FILTERS = [
  { key: 'all',         label: 'Toutes' },
  { key: 'weight_loss', label: 'Perte de poids' },
  { key: 'muscle_gain', label: 'Prise de masse' },
  { key: 'quick',       label: 'Rapide' },
  { key: 'breakfast',   label: 'Petit-déj' },
  { key: 'vegan',       label: 'Végan' },
]

export function RecipesTab() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [selected, setSelected] = useState<Recipe | null>(null)
  const addEntry = useFoodLogStore((s) => s.addEntry)
  const showToast = useToastStore((s) => s.showToast)

  const filtered = RECIPES.filter((r) => {
    const matchSearch = r.name.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'all' || r.categories.includes(filter)
    return matchSearch && matchFilter
  })

  function addRecipeToJournal(recipe: Recipe) {
    const today = new Date().toISOString().split('T')[0]
    addEntry({
      date: today,
      dishName: recipe.name,
      mealType: 'lunch',
      calories: recipe.calories,
      proteinG: recipe.proteinG,
      carbsG: recipe.carbsG,
      fatG: recipe.fatG,
      fiberG: 0,
      portionMultiplier: 1,
      confidence: 1,
      ingredients: recipe.ingredients,
    })
    showToast(`${recipe.name} ajouté au journal !`, 'success')
    setSelected(null)
  }

  return (
    <div className="space-y-4 pt-2">
      <input
        type="text"
        placeholder="Rechercher une recette…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full h-12 px-4 rounded-xl border border-gray-200 bg-white text-sm outline-none focus:border-brand-purple"
      />

      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTERS.map(({ key, label }) => (
          <button
            key={key}
            onClick={() => setFilter(key)}
            className="flex-shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-colors"
            style={{
              backgroundColor: filter === key ? '#3C3489' : '#F3F4F6',
              color: filter === key ? '#FFFFFF' : '#6B7280',
            }}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3">
        {filtered.map((recipe) => (
          <button
            key={recipe.id}
            onClick={() => setSelected(recipe)}
            className="text-left rounded-2xl overflow-hidden shadow-sm active:scale-95 transition-transform"
          >
            <div
              className="p-4 flex flex-col gap-2"
              style={{
                background: 'linear-gradient(135deg, #3C3489 0%, #1D9E75 100%)',
              }}
            >
              <span className="text-3xl">{recipe.emoji}</span>
              <p className="text-white font-semibold text-sm leading-tight">{recipe.name}</p>
              <div className="flex items-center gap-2">
                <span className="text-xs text-white/80">{recipe.calories} kcal</span>
                <span className="text-xs text-white/60">·</span>
                <span className="text-xs text-white/80">{recipe.prepTimeMin} min</span>
              </div>
            </div>
          </button>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-center text-gray-400 text-sm py-8">Aucune recette trouvée</p>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-end"
          style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}
          onClick={() => setSelected(null)}
        >
          <div
            className="bg-white rounded-t-3xl w-full max-w-[430px] mx-auto p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <span className="text-4xl">{selected.emoji}</span>
              <div>
                <p className="font-bold text-lg" style={{ color: '#1A1A2E' }}>{selected.name}</p>
                <p className="text-sm text-gray-500">{selected.prepTimeMin} min de préparation</p>
              </div>
            </div>
            <div className="flex gap-3">
              {[
                { label: 'Calories', value: `${selected.calories} kcal`, color: '#3C3489', bg: '#EDE9FE' },
                { label: 'Protéines', value: `${selected.proteinG}g`, color: '#EF4444', bg: '#FEF2F2' },
                { label: 'Glucides', value: `${selected.carbsG}g`, color: '#F59E0B', bg: '#FFFBEB' },
                { label: 'Lipides', value: `${selected.fatG}g`, color: '#1D9E75', bg: '#E8F7F1' },
              ].map(({ label, value, color, bg }) => (
                <div key={label} className="flex-1 rounded-xl p-2 text-center" style={{ backgroundColor: bg }}>
                  <p className="text-xs font-bold" style={{ color }}>{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 mb-2">INGRÉDIENTS</p>
              <div className="flex flex-wrap gap-1.5">
                {selected.ingredients.map((ing) => (
                  <span
                    key={ing}
                    className="px-2.5 py-1 rounded-full text-xs"
                    style={{ backgroundColor: '#F3F4F6', color: '#6B7280' }}
                  >
                    {ing}
                  </span>
                ))}
              </div>
            </div>
            <button
              onClick={() => addRecipeToJournal(selected)}
              className="w-full h-14 rounded-2xl text-white font-semibold"
              style={{ backgroundColor: '#3C3489' }}
            >
              Ajouter au journal
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
