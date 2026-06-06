import { useMemo } from 'react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from 'recharts'
import { CATEGORIES, getCat, fmt } from '../lib/constants'
import { format, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, subMonths } from 'date-fns'

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2">
      <p className="text-xs text-gray-500 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} className="text-sm font-semibold" style={{ color: p.color }}>{fmt(p.value)}</p>
      ))}
    </div>
  )
}

export default function MonthlyChart({ expenses }) {
  const now = new Date()

  const dailyData = useMemo(() => {
    const start = startOfMonth(now)
    const end = endOfMonth(now)
    const days = eachDayOfInterval({ start, end })
    return days.map(day => {
      const dateStr = format(day, 'yyyy-MM-dd')
      const total = expenses
        .filter(e => e.date === dateStr)
        .reduce((s, e) => s + Number(e.amount), 0)
      return { date: format(day, 'd'), total }
    })
  }, [expenses])

  const categoryData = useMemo(() => {
    const monthStr = format(now, 'yyyy-MM')
    const map = {}
    expenses
      .filter(e => e.date.startsWith(monthStr))
      .forEach(e => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
    return Object.entries(map)
      .map(([cat, total]) => ({ name: getCat(cat).label, value: total, color: getCat(cat).color }))
      .sort((a, b) => b.value - a.value)
  }, [expenses])

  const last6Months = useMemo(() => {
    return Array.from({ length: 6 }, (_, i) => {
      const month = subMonths(now, 5 - i)
      const monthStr = format(month, 'yyyy-MM')
      const total = expenses
        .filter(e => e.date.startsWith(monthStr))
        .reduce((s, e) => s + Number(e.amount), 0)
      return { month: format(month, 'MMM'), total }
    })
  }, [expenses])

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-1">Daily spending — {format(now, 'MMMM yyyy')}</h3>
        <p className="text-xs text-gray-400 mb-4">Each bar = one day's total expenses</p>
        <ResponsiveContainer width="100%" height={180}>
          <BarChart data={dailyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
              interval={4} />
            <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
              tickFormatter={v => v >= 1000 ? `${v / 1000}k` : v} />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6' }} />
            <Bar dataKey="total" fill="#111827" radius={[4, 4, 0, 0]} maxBarSize={20} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">By category this month</h3>
          {categoryData.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-8">No data this month</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={50} outerRadius={80}
                  dataKey="value" paddingAngle={2}>
                  {categoryData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => fmt(v)} />
                <Legend
                  formatter={(value) => <span style={{ fontSize: 11, color: '#6B7280' }}>{value}</span>}
                  iconSize={8} iconType="circle"
                />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-4">Last 6 months</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={last6Months} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#9CA3AF' }} axisLine={false} tickLine={false}
                tickFormatter={v => v >= 1000 ? `${v / 1000}k` : v} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: '#F3F4F6' }} />
              <Bar dataKey="total" radius={[4, 4, 0, 0]} maxBarSize={32}>
                {last6Months.map((_, i) => (
                  <Cell key={i} fill={i === 5 ? '#111827' : '#E5E7EB'} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}
