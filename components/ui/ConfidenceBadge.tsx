interface ConfidenceBadgeProps {
  confidence: number
}

export function ConfidenceBadge({ confidence }: ConfidenceBadgeProps) {
  const pct = Math.round(confidence * 100)

  let label: string
  let color: string
  let bg: string

  if (confidence >= 0.8) {
    label = 'Haute précision'
    color = '#1D9E75'
    bg = '#E8F7F1'
  } else if (confidence >= 0.5) {
    label = 'Précision moyenne'
    color = '#F59E0B'
    bg = '#FFFBEB'
  } else {
    label = 'Faible précision'
    color = '#EF4444'
    bg = '#FEF2F2'
  }

  return (
    <div
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold"
      style={{ backgroundColor: bg, color }}
    >
      <span>{pct}% —</span>
      <span>{label}</span>
    </div>
  )
}
