'use client'

import { usePathname, useRouter } from 'next/navigation'

const TABS = [
  { path: '/dashboard', icon: '🏠', label: 'Accueil' },
  { path: '/scan',      icon: '📷', label: 'Scanner' },
  { path: '/journal',   icon: '📋', label: 'Journal' },
  { path: '/profile',   icon: '👤', label: 'Profil'  },
]

export function BottomNav() {
  const pathname = usePathname()
  const router = useRouter()

  const isOnboarding = pathname === '/' || pathname.startsWith('/onboarding')
  if (isOnboarding) return null

  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-gray-200"
      style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <div className="max-w-[430px] mx-auto flex h-16">
        {TABS.map(({ path, icon, label }) => {
          const active = pathname.startsWith(path)
          return (
            <button
              key={path}
              onClick={() => router.push(path)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 transition-colors"
              style={{
                borderTop: active ? '2px solid #3C3489' : '2px solid transparent',
                color: active ? '#3C3489' : '#9CA3AF',
              }}
            >
              <span className="text-xl leading-none">{icon}</span>
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          )
        })}
      </div>
    </nav>
  )
}
