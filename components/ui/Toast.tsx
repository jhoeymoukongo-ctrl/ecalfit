'use client'

import { useToastStore } from '@/stores/toastStore'
import { useEffect, useState } from 'react'

export function Toast() {
  const { message, type, visible } = useToastStore()
  const [exiting, setExiting] = useState(false)

  useEffect(() => {
    if (!visible) {
      setExiting(true)
      const t = setTimeout(() => setExiting(false), 250)
      return () => clearTimeout(t)
    }
    setExiting(false)
  }, [visible])

  if (!visible && !exiting) return null

  const styles: Record<string, { bg: string; text: string }> = {
    success: { bg: '#1D9E75', text: '#FFFFFF' },
    purple:  { bg: '#3C3489', text: '#FFFFFF' },
    badge:   { bg: '#3C3489', text: '#FFFFFF' },
  }
  const { bg, text } = styles[type] || styles.success

  return (
    <div
      className={`fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl shadow-lg
        flex items-center gap-2 max-w-[320px] w-max
        ${visible ? 'animate-slide-up' : 'animate-fade-out'}`}
      style={{ backgroundColor: bg, color: text }}
    >
      {type === 'badge' && <span>🏆</span>}
      <p className="text-sm font-semibold whitespace-nowrap">{message}</p>
    </div>
  )
}
