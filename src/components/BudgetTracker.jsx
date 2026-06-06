import { useState, useMemo } from 'react'
import { CATEGORIES, fmt } from '../lib/constants'
import { format } from 'date-fns'
import { Pencil, Check, X } from 'lucide-react'

export default function BudgetTracker({ expenses, budgets, onUpdateBudget }) {
  const [editing, setEditing] = useState(null)
  const [editVal, setEditVal] = useState('')
  const [saving, setSaving] = useState(false)

  const now = new Date()
  const monthStr = format(now, 'yyyy-MM')

  const catTotals = useMemo(() => {
    const map = {}
    expenses
      .filter(e => e.date.startsWith(monthStr))
      .forEach(e => { map[e.category] = (map[e.category] || 0) + Number(e.amount) })
    return map
  }, [expenses, monthStr])

  const handleSave = async (catId) => {
    const val = Number(editVal)
    if (!val || val <= 0) return
    setSaving(true)
    try { await onUpdateBudget(catId, val); setEditing(null) }
    finally { setSaving(false) }
  }

  const monthTotal = Object.values(catTotals).reduce((s, v) => s + v, 0)
  const budgetTotal = Object.values(budgets).reduce((s, v) => s + v, 0)
  const overallPct = budgetTotal > 0 ? Math.min((monthTotal / budgetTotal) * 100, 100) : 0

  return (
    <div className="space-y-5">
      <div className="card p-5">
        <div className="flex items-end justify-between mb-3">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">Overall — {format(now, 'MMMM yyyy')}</p>
            <p className="text-2xl font-bold text-gray-900 mt-0.5">{fmt(monthTotal)}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-400">of {fmt(budgetTotal)} budget</p>
            <p className={`text-sm font-semibold mt-0.5 ${overallPct >= 100 ? 'text-red-600' : overallPct >= 80 ? 'text-amber-600' : 'text-green-600'}`}>
              {fmt(Math.max(budgetTotal - monthTotal, 0))} left
            </p>
          </div>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div
            className={`h-2 rounded-full transition-all ${overallPct >= 100 ? 'bg-red-500' : overallPct >= 80 ? 'bg-amber-500' : 'bg-green-500'}`}
            style={{ width: `${overallPct}%` }}
          />
        </div>
        <p className="text-xs text-gray-400 mt-1.5 text-right">{Math.round(overallPct)}% used</p>
      </div>

      <div className="space-y-3">
        {CATEGORIES.map(cat => {
          const spent = catTotals[cat.id] || 0
          const budget = budgets[cat.id] || 0
          const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0
          const isOver = pct >= 100
          const isWarn = pct >= 80 && !isOver
          const barColor = isOver ? '#EF4444' : isWarn ? '#F59E0B' : cat.color

          return (
            <div key={cat.id} className="card p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ backgroundColor: cat.bg }}>
                    {catEmoji(cat.id)}
                  </div>
                  <span className="text-sm font-medium text-gray-800">{cat.label}</span>
                  {isOver && <span className="text-xs bg-red-50 text-red-600 px-2 py-0.5 rounded-full font-medium">Over budget!</span>}
                  {isWarn && <span className="text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full font-medium">Nearly full</span>}
                </div>

                {editing === cat.id ? (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-gray-400">₹</span>
                    <input
                      type="number" min="0" className="w-24 text-xs input py-1"
                      value={editVal} onChange={e => setEditVal(e.target.value)}
                      onKeyDown={e => { if (e.key === 'Enter') handleSave(cat.id); if (e.key === 'Escape') setEditing(null) }}
                      autoFocus
                    />
                    <button onClick={() => handleSave(cat.id)} disabled={saving}
                      className="text-green-600 hover:text-green-800 p-0.5">
                      <Check size={14} />
                    </button>
                    <button onClick={() => setEditing(null)} className="text-gray-400 hover:text-gray-600 p-0.5">
                      <X size={14} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500">{fmt(spent)} / {fmt(budget)}</span>
                    <button
                      onClick={() => { setEditing(cat.id); setEditVal(String(budget)) }}
                      className="text-gray-300 hover:text-gray-600 transition-colors"
                    >
                      <Pencil size={12} />
                    </button>
                  </div>
                )}
              </div>

              <div className="w-full bg-gray-100 rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%`, backgroundColor: barColor }}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function catEmoji(cat) {
  const map = { food: '🍽️', transport: '🚗', shopping: '🛍️', health: '💊', entertainment: '🎬', utilities: '⚡', education: '📚', other: '📦' }
  return map[cat] || '📦'
}
