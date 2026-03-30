'use client'

interface PortionSliderProps {
  value: number
  onChange: (value: number) => void
}

const STEPS = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

export function PortionSlider({ value, onChange }: PortionSliderProps) {
  const index = STEPS.indexOf(value)
  const displayIndex = index === -1 ? 2 : index

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <div className="flex justify-between items-center mb-3">
        <p className="font-semibold text-sm" style={{ color: '#1A1A2E' }}>Portion</p>
        <div
          className="px-3 py-1 rounded-full text-sm font-bold"
          style={{ backgroundColor: '#EDE9FE', color: '#3C3489' }}
        >
          ×{value}
        </div>
      </div>
      <input
        type="range"
        min={0}
        max={STEPS.length - 1}
        step={1}
        value={displayIndex}
        onChange={(e) => onChange(STEPS[parseInt(e.target.value)])}
        className="w-full"
      />
      <div className="flex justify-between mt-2">
        {STEPS.map((s) => (
          <span
            key={s}
            className="text-xs"
            style={{ color: s === value ? '#3C3489' : '#9CA3AF' }}
          >
            ×{s}
          </span>
        ))}
      </div>
    </div>
  )
}
