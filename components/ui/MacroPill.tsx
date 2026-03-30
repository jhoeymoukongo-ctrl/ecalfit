interface MacroPillProps {
  type: 'protein' | 'carbs' | 'fat'
  current: number
  target: number
}

const CONFIG = {
  protein: { label: 'Protéines', color: '#EF4444', bg: '#FEF2F2' },
  carbs:   { label: 'Glucides',  color: '#F59E0B', bg: '#FFFBEB' },
  fat:     { label: 'Lipides',   color: '#1D9E75', bg: '#ECFDF5' },
}

export function MacroPill({ type, current, target }: MacroPillProps) {
  const { label, color, bg } = CONFIG[type]
  const progress = target > 0 ? Math.min(current / target, 1) * 100 : 0

  return (
    <div className="rounded-xl bg-white shadow-sm p-3 flex-1" style={{ minWidth: 0 }}>
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: color }} />
          <span className="text-xs text-gray-500 truncate">{label}</span>
        </div>
        <span className="text-xs font-bold ml-1 flex-shrink-0" style={{ color }}>
          {Math.round(current)}g
        </span>
      </div>
      <div className="h-1.5 rounded-full overflow-hidden" style={{ backgroundColor: bg }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${progress}%`, backgroundColor: color }}
        />
      </div>
      <p className="text-xs text-gray-400 mt-1">/ {target}g</p>
    </div>
  )
}
