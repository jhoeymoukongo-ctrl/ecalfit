'use client'

interface ScanButtonProps {
  onClick: () => void
}

export function ScanButton({ onClick }: ScanButtonProps) {
  return (
    <button
      onClick={onClick}
      className="w-full h-16 rounded-2xl flex items-center justify-center gap-3
        font-bold text-lg text-white active:scale-[0.97] transition-transform shadow-lg"
      style={{
        background: 'linear-gradient(135deg, #3C3489 0%, #1D9E75 100%)',
        boxShadow: '0 8px 24px rgba(60, 52, 137, 0.35)',
      }}
    >
      <span className="text-2xl">📷</span>
      Scanner mon repas
    </button>
  )
}
