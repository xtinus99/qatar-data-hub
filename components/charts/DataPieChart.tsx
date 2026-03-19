'use client'
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
} from 'recharts'
import type { ChartConfig } from './ChartRenderer'

const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#14b8a6', '#f97316']

interface DataPieChartProps {
  config: ChartConfig
}

export function DataPieChart({ config }: DataPieChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <PieChart>
        <Pie
          data={config.data}
          dataKey={config.yField}
          nameKey={config.xField}
          cx="50%"
          cy="50%"
          outerRadius={100}
        >
          {config.data.map((_, i) => (
            <Cell key={`cell-${i}`} fill={CHART_COLORS[i % CHART_COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
