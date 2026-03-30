'use client'

interface CalorieRingProps {
  consumed: number
  target: number
}

export function CalorieRing({ consumed, target }: CalorieRingProps) {
  const progress = target > 0 ? Math.min(consumed / target, 1) : 0
  const circumference = 2 * Math.PI * 90
  const offset = circumference * (1 - progress)
  const color = progress >= 1 ? '#1D9E75' : '#3C3489'
  const remaining = Math.max(target - consumed, 0)

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative w-[220px] h-[220px]">
        <svg viewBox="0 0 220 220" className="w-full h-full -rotate-90">
          <circle
            cx="110" cy="110" r="90"
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="14"
          />
          <circle
            cx="110" cy="110" r="90"
            fill="none"
            stroke={color}
            strokeWidth="14"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{
              transition: 'stroke-dashoffset 0.8s ease-out, stroke 0.3s',
            }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-black" style={{ color: '#1A1A2E' }}>
            {Math.round(consumed).toLocaleString('fr-FR')}
          </span>
          <span className="text-sm text-gray-500 mt-0.5">
            / {target.toLocaleString('fr-FR')} kcal
          </span>
        </div>
      </div>
      <p className="text-sm font-medium" style={{ color: '#1D9E75' }}>
        {Math.round(remaining).toLocaleString('fr-FR')} kcal restantes
      </p>
    </div>
  )
}
