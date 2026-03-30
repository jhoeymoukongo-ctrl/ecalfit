'use client'

import { useState } from 'react'
import { useProfileStore } from '@/stores/profileStore'
import { useToastStore } from '@/stores/toastStore'
import { GOAL_LABELS, GOAL_EMOJIS } from '@/lib/tdee'
import { Goal } from '@/lib/types'
import { RecipesTab } from '@/components/profile/RecipesTab'
import { CommunityTab } from '@/components/profile/CommunityTab'

type Tab = 'profile' | 'recipes' | 'community'

const TABS: { key: Tab; icon: string; label: string }[] = [
  { key: 'profile',   icon: '👤', label: 'Profil' },
  { key: 'recipes',   icon: '🍽️', label: 'Recettes' },
  { key: 'community', icon: '👥', label: 'Communauté' },
]

export default function ProfilePage() {
  const [tab, setTab] = useState<Tab>('profile')
  const { profile, setProfile, updateGoal } = useProfileStore()
  const showToast = useToastStore((s) => s.showToast)
  const [editCalories, setEditCalories] = useState(false)
  const [caloriesInput, setCaloriesInput] = useState('')

  if (!profile) return null

  const initials = profile.name.slice(0, 2).toUpperCase()

  function saveCalories() {
    const v = parseInt(caloriesInput)
    if (v && v >= 1000 && v <= 5000) {
      setProfile({ ...profile!, dailyCalories: v })
      showToast('Objectif calorique mis à jour', 'success')
    }
    setEditCalories(false)
  }

  return (
    <main className="min-h-screen bg-app-bg pb-20">
      <div className="max-w-[430px] mx-auto px-4 pt-6 space-y-5">
        {/* Tabs */}
        <div className="flex gap-1 p-1 rounded-xl" style={{ backgroundColor: '#F3F4F6' }}>
          {TABS.map(({ key, icon, label }) => (
            <button
              key={key}
              onClick={() => setTab(key)}
              className="flex-1 py-2.5 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1"
              style={{
                backgroundColor: tab === key ? '#FFFFFF' : 'transparent',
                color: tab === key ? '#3C3489' : '#6B7280',
                boxShadow: tab === key ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
              }}
            >
              <span>{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Profile tab */}
        {tab === 'profile' && (
          <div className="space-y-4">
            {/* Avatar + name */}
            <div className="bg-white rounded-3xl p-6 shadow-sm flex items-center gap-4">
              <div
                className="w-16 h-16 rounded-full flex items-center justify-center text-xl font-black text-white flex-shrink-0"
                style={{ backgroundColor: '#3C3489' }}
              >
                {initials}
              </div>
              <div>
                <h2 className="text-xl font-black" style={{ color: '#1A1A2E' }}>{profile.name}</h2>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <span>{GOAL_EMOJIS[profile.goal]}</span>
                  <span>{GOAL_LABELS[profile.goal]}</span>
                </p>
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-3">
              {[
                { label: 'Poids', value: `${profile.weightKg} kg` },
                { label: 'Taille', value: `${profile.heightCm} cm` },
                { label: 'Objectif', value: `${profile.targetWeightKg} kg` },
              ].map(({ label, value }) => (
                <div key={label} className="flex-1 bg-white rounded-2xl p-3 text-center shadow-sm">
                  <p className="font-black text-lg" style={{ color: '#1A1A2E' }}>{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              ))}
            </div>

            {/* Goal */}
            <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
              <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>Objectif</p>
              <div className="flex gap-2">
                {(['weight_loss', 'maintenance', 'muscle_gain'] as Goal[]).map((g) => (
                  <button
                    key={g}
                    onClick={() => updateGoal(g)}
                    className="flex-1 py-2.5 rounded-xl text-xs font-semibold transition-all border-2"
                    style={{
                      borderColor: profile.goal === g ? '#3C3489' : '#E5E7EB',
                      backgroundColor: profile.goal === g ? '#EDE9FE' : '#FFFFFF',
                      color: profile.goal === g ? '#3C3489' : '#6B7280',
                    }}
                  >
                    {GOAL_EMOJIS[g]} {GOAL_LABELS[g]}
                  </button>
                ))}
              </div>
            </div>

            {/* Calories */}
            <div className="bg-white rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>Objectif calorique</p>
                <button
                  onClick={() => {
                    setEditCalories(!editCalories)
                    setCaloriesInput(String(profile.dailyCalories))
                  }}
                  className="text-xs font-semibold"
                  style={{ color: '#3C3489' }}
                >
                  {editCalories ? 'Annuler' : 'Modifier'}
                </button>
              </div>
              {editCalories ? (
                <div className="flex gap-2">
                  <input
                    type="number"
                    value={caloriesInput}
                    onChange={(e) => setCaloriesInput(e.target.value)}
                    className="flex-1 h-12 px-4 rounded-xl border border-gray-200 text-base font-bold outline-none focus:border-brand-purple"
                  />
                  <button
                    onClick={saveCalories}
                    className="px-6 h-12 rounded-xl text-white font-semibold text-sm"
                    style={{ backgroundColor: '#3C3489' }}
                  >
                    OK
                  </button>
                </div>
              ) : (
                <p className="text-3xl font-black" style={{ color: '#3C3489' }}>
                  {profile.dailyCalories.toLocaleString('fr-FR')}
                  <span className="text-sm font-normal text-gray-500 ml-2">kcal / jour</span>
                </p>
              )}
            </div>

            {/* Premium banner */}
            <div
              className="rounded-2xl p-5 text-center"
              style={{ background: 'linear-gradient(135deg, #EDE9FE, #E8F7F1)' }}
            >
              <p className="text-2xl mb-1">⭐</p>
              <p className="font-bold" style={{ color: '#3C3489' }}>E-CalFit Premium</p>
              <p className="text-xs text-gray-500 mt-1">
                Plans personnalisés, coach IA, recettes illimitées
              </p>
              <button
                className="mt-3 h-10 px-6 rounded-xl text-white text-sm font-semibold"
                style={{ backgroundColor: '#3C3489' }}
                onClick={() => showToast('Bientôt disponible !', 'purple')}
              >
                Découvrir
              </button>
            </div>
          </div>
        )}

        {tab === 'recipes' && <RecipesTab />}
        {tab === 'community' && <CommunityTab />}
      </div>
    </main>
  )
}
