'use client'
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import type { ChartConfig } from './ChartRenderer'

const CHART_COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6']

interface DataLineChartProps {
  config: ChartConfig
}

export function DataLineChart({ config }: DataLineChartProps) {
  return (
    <ResponsiveContainer width="100%" height={300}>
      <LineChart data={config.data} margin={{ top: 8, right: 8, left: 0, bottom: 8 }}>
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey={config.xField} tick={{ fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} />
        <Tooltip />
        <Legend />
        <Line
          type="monotone"
          dataKey={config.yField}
          stroke={CHART_COLORS[0]}
          name={config.yField}
          dot={false}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
