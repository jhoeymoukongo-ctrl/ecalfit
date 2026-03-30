'use client'

import { useGamificationStore } from '@/stores/gamificationStore'

export function StepsCard() {
  const dailySteps = useGamificationStore((s) => s.dailySteps)
  const setSteps = useGamificationStore((s) => s.setSteps)
  const target = 10000
  const progress = Math.min(dailySteps / target, 1)

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="text-xs text-gray-500">Activité du jour</p>
          <p className="text-xl font-black" style={{ color: '#1A1A2E' }}>
            {dailySteps.toLocaleString('fr-FR')}
            <span className="text-sm font-normal text-gray-500 ml-1">pas</span>
          </p>
        </div>
        <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
          style={{ backgroundColor: '#E8F7F1' }}>
          👟
        </div>
      </div>
      <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress * 100}%`, backgroundColor: '#1D9E75' }}
        />
      </div>
      <div className="flex justify-between mt-1.5">
        <span className="text-xs text-gray-400">0</span>
        <span className="text-xs text-gray-400">{target.toLocaleString('fr-FR')} pas</span>
      </div>
      <div className="mt-3 flex gap-2">
        {[2000, 5000, 8000, 10000].map((n) => (
          <button
            key={n}
            onClick={() => setSteps(n)}
            className="flex-1 text-xs py-1.5 rounded-lg font-medium transition-colors"
            style={{
              backgroundColor: dailySteps === n ? '#3C3489' : '#F3F4F6',
              color: dailySteps === n ? '#FFFFFF' : '#6B7280',
            }}
          >
            {(n / 1000).toFixed(0)}k
          </button>
        ))}
      </div>
    </div>
  )
}
