'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/stores/profileStore'

export default function Home() {
  const router = useRouter()
  const profile = useProfileStore((s) => s.profile)

  useEffect(() => {
    if (profile?.onboardingCompleted) {
      router.replace('/dashboard')
    } else {
      router.replace('/onboarding')
    }
  }, [profile, router])

  return (
    <div className="min-h-screen bg-app-bg flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div
          className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl"
          style={{ background: 'linear-gradient(135deg, #3C3489, #1D9E75)' }}
        >
          🥗
        </div>
        <div
          className="w-8 h-1 rounded-full animate-pulse"
          style={{ backgroundColor: '#3C3489' }}
        />
      </div>
    </div>
  )
}
