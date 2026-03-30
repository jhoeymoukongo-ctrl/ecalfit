'use client'

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'

interface WeeklyChartProps {
  data: { date: string; calories: number }[]
  target: number
}

export function WeeklyChart({ data, target }: WeeklyChartProps) {
  const formatted = data.map((d) => ({
    ...d,
    label: new Date(d.date + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'short' }),
  }))

  return (
    <div className="bg-white rounded-2xl p-4 shadow-sm">
      <p className="font-semibold text-sm mb-4" style={{ color: '#1A1A2E' }}>
        7 derniers jours
      </p>
      <ResponsiveContainer width="100%" height={160}>
        <BarChart data={formatted} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <CartesianGrid vertical={false} stroke="#F3F4F6" />
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 10, fill: '#9CA3AF' }}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            formatter={(value) => [`${value} kcal`, '']}
            contentStyle={{
              borderRadius: 12,
              border: 'none',
              boxShadow: '0 4px 16px rgba(0,0,0,0.1)',
              fontSize: 12,
            }}
          />
          <ReferenceLine
            y={target}
            stroke="#3C3489"
            strokeDasharray="4 4"
            strokeWidth={1.5}
          />
          <Bar
            dataKey="calories"
            fill="#3C3489"
            radius={[6, 6, 0, 0]}
            maxBarSize={32}
          />
        </BarChart>
      </ResponsiveContainer>
      <p className="text-xs text-gray-400 mt-2 text-center">
        --- Objectif {target.toLocaleString('fr-FR')} kcal
      </p>
    </div>
  )
}
