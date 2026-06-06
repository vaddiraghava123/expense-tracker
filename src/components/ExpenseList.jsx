import { useState } from 'react'
import { getCat, fmt } from '../lib/constants'
import { Trash2, ChevronDown, ChevronUp, Search } from 'lucide-react'
import { format, parseISO } from 'date-fns'

export default function ExpenseList({ expenses, onDelete }) {
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('all')
  const [sortDesc, setSortDesc] = useState(true)
  const [deletingId, setDeletingId] = useState(null)

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return
    setDeletingId(id)
    try { await onDelete(id) } finally { setDeletingId(null) }
  }

  const filtered = expenses
    .filter(e => {
      const matchSearch = e.description.toLowerCase().includes(search.toLowerCase())
      const matchCat = catFilter === 'all' || e.category === catFilter
      return matchSearch && matchCat
    })
    .sort((a, b) => sortDesc
      ? new Date(b.date) - new Date(a.date)
      : new Date(a.date) - new Date(b.date)
    )

  const uniqueCats = [...new Set(expenses.map(e => e.category))]

  return (
    <div className="space-y-4">
      <div className="flex gap-2 flex-wrap">
        <div className="relative flex-1 min-w-40">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="input pl-9 text-sm"
            placeholder="Search expenses…"
            value={search} onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className="input w-auto text-sm"
          value={catFilter} onChange={e => setCatFilter(e.target.value)}
        >
          <option value="all">All categories</option>
          {uniqueCats.map(c => {
            const cat = getCat(c)
            return <option key={c} value={c}>{cat.label}</option>
          })}
        </select>
        <button
          className="btn-ghost flex items-center gap-1 text-xs"
          onClick={() => setSortDesc(d => !d)}
        >
          Date {sortDesc ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <p className="text-sm">No expenses found</p>
          <p className="text-xs mt-1">Try adjusting filters or add a new expense</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map(exp => {
            const cat = getCat(exp.category)
            return (
              <div key={exp.id}
                className="flex items-center gap-3 px-4 py-3 rounded-xl border border-gray-100 hover:border-gray-200 hover:bg-gray-50 transition-all group"
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 text-base"
                  style={{ backgroundColor: cat.bg }}
                >
                  {catIcon(exp.category)}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{exp.description}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    <span style={{ color: cat.color }} className="font-medium">{cat.label}</span>
                    {' · '}{format(parseISO(exp.date), 'dd MMM yyyy')}
                    {' · '}{exp.payment}
                  </p>
                </div>
                <p className="text-sm font-semibold text-gray-900 flex-shrink-0">{fmt(exp.amount)}</p>
                <button
                  onClick={() => handleDelete(exp.id)}
                  disabled={deletingId === exp.id}
                  className="opacity-0 group-hover:opacity-100 text-gray-300 hover:text-red-500 transition-all ml-1"
                  aria-label="Delete"
                >
                  {deletingId === exp.id
                    ? <span className="text-xs text-gray-400">…</span>
                    : <Trash2 size={15} />
                  }
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function catIcon(cat) {
  const icons = {
    food: '🍽️', transport: '🚗', shopping: '🛍️',
    health: '💊', entertainment: '🎬', utilities: '⚡',
    education: '📚', other: '📦',
  }
  return icons[cat] || '📦'
}
