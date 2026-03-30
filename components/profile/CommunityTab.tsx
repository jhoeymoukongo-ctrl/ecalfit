'use client'

import { useToastStore } from '@/stores/toastStore'

export function CommunityTab() {
  const showToast = useToastStore((s) => s.showToast)

  const previews = [
    { title: 'Défis hebdomadaires', desc: 'Relève des défis avec la communauté', emoji: '🏆' },
    { title: 'Partage de recettes', desc: 'Inspire-toi des repas de tes amis',    emoji: '🍽️' },
    { title: 'Classements',         desc: 'Compare tes progrès',                  emoji: '📊' },
  ]

  return (
    <div className="space-y-4 pt-2">
      <div className="rounded-2xl p-5 text-center" style={{ backgroundColor: '#EDE9FE' }}>
        <p className="text-3xl mb-2">👥</p>
        <p className="font-bold text-lg" style={{ color: '#3C3489' }}>Bientôt disponible</p>
        <p className="text-sm text-gray-500 mt-1">
          La communauté E-CalFit arrive très bientôt !
        </p>
      </div>

      {previews.map((p) => (
        <div
          key={p.title}
          className="bg-white rounded-2xl p-4 flex items-center gap-3 shadow-sm"
          style={{ opacity: 0.6 }}
        >
          <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl flex-shrink-0"
            style={{ backgroundColor: '#F3F4F6' }}>
            {p.emoji}
          </div>
          <div className="flex-1">
            <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>{p.title}</p>
            <p className="text-xs text-gray-500">{p.desc}</p>
          </div>
        </div>
      ))}

      <button
        onClick={() => showToast('Tu seras alerté au lancement ! 🚀', 'purple')}
        className="w-full h-12 rounded-2xl font-semibold text-sm text-white"
        style={{ backgroundColor: '#3C3489' }}
      >
        M'alerter au lancement
      </button>
    </div>
  )
}
