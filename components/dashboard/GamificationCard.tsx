'use client'

import { useGamificationStore } from '@/stores/gamificationStore'

export function GamificationCard() {
  const { currentStreak, longestStreak, badges } = useGamificationStore()
  const unlocked = badges.filter((b) => b.unlockedAt)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>
          Progression
        </p>
        <div
          className="flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
          style={{ backgroundColor: '#FFF7ED', color: '#F59E0B' }}
        >
          🔥 {currentStreak} jours
        </div>
      </div>

      <div className="flex gap-3 mb-4">
        <div className="flex-1 rounded-xl p-3 text-center" style={{ backgroundColor: '#EDE9FE' }}>
          <p className="text-2xl font-black" style={{ color: '#3C3489' }}>{currentStreak}</p>
          <p className="text-xs text-gray-500 mt-0.5">Streak actuel</p>
        </div>
        <div className="flex-1 rounded-xl p-3 text-center" style={{ backgroundColor: '#E8F7F1' }}>
          <p className="text-2xl font-black" style={{ color: '#1D9E75' }}>{longestStreak}</p>
          <p className="text-xs text-gray-500 mt-0.5">Record</p>
        </div>
        <div className="flex-1 rounded-xl p-3 text-center" style={{ backgroundColor: '#F3F4F6' }}>
          <p className="text-2xl font-black" style={{ color: '#1A1A2E' }}>{unlocked.length}</p>
          <p className="text-xs text-gray-500 mt-0.5">Badges</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {badges.map((b) => (
          <div
            key={b.id}
            title={b.description}
            className="text-xl leading-none"
            style={{ opacity: b.unlockedAt ? 1 : 0.25 }}
          >
            {b.emoji}
          </div>
        ))}
      </div>
    </div>
  )
}
