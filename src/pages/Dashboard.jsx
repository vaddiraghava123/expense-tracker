import { useState, useMemo } from 'react'
import { useAuth } from '../hooks/useAuth'
import { useExpenses } from '../hooks/useExpenses'
import AddExpenseForm from '../components/AddExpenseForm'
import ExpenseList from '../components/ExpenseList'
import MonthlyChart from '../components/MonthlyChart'
import BudgetTracker from '../components/BudgetTracker'
import { fmt } from '../lib/constants'
import { format, startOfMonth, isToday, parseISO } from 'date-fns'
import { LogOut, Plus, X, LayoutDashboard, List, BarChart2, Target, Wallet } from 'lucide-react'

const TABS = [
  { id: 'overview', label: 'Overview',  Icon: LayoutDashboard },
  { id: 'expenses', label: 'Expenses',  Icon: List },
  { id: 'charts',   label: 'Charts',    Icon: BarChart2 },
  { id: 'budget',   label: 'Budget',    Icon: Target },
]

export default function Dashboard() {
  const { session, signOut } = useAuth()
  const userId = session?.user?.id
  const phone = session?.user?.phone || ''
  const { expenses, budgets, loading, addExpense, deleteExpense, updateBudget } = useExpenses(userId)
  const [tab, setTab] = useState('overview')
  const [showModal, setShowModal] = useState(false)

  const now = new Date()
  const monthStr = format(now, 'yyyy-MM')

  const stats = useMemo(() => {
    const todayTotal = expenses
      .filter(e => isToday(parseISO(e.date)))
      .reduce((s, e) => s + Number(e.amount), 0)
    const monthTotal = expenses
      .filter(e => e.date.startsWith(monthStr))
      .reduce((s, e) => s + Number(e.amount), 0)
    const budgetTotal = Object.values(budgets).reduce((s, v) => s + v, 0)
    return { todayTotal, monthTotal, budgetTotal, remaining: budgetTotal - monthTotal }
  }, [expenses, budgets, monthStr])

  const recentExpenses = useMemo(() =>
    expenses.filter(e => e.date.startsWith(monthStr)).slice(0, 5),
    [expenses, monthStr]
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-20">
        <div className="max-w-3xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-gray-900 rounded-xl flex items-center justify-center">
              <Wallet size={15} className="text-white" />
            </div>
            <span className="text-sm font-semibold text-gray-900">Expense Tracker</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-400 hidden sm:block">{phone}</span>
            <button
              onClick={signOut}
              className="btn-ghost flex items-center gap-1.5 text-xs"
            >
              <LogOut size={13} /> Sign out
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <p className="text-xs text-gray-400 uppercase tracking-wide font-medium">{format(now, 'EEEE, d MMMM yyyy')}</p>
            <h2 className="text-xl font-bold text-gray-900 mt-0.5">Good {greeting()}, 👋</h2>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="btn-primary flex items-center gap-2"
          >
            <Plus size={15} /> Add
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Today's spend", value: fmt(stats.todayTotal), accent: 'text-gray-900' },
            { label: 'This month',    value: fmt(stats.monthTotal), accent: 'text-gray-900' },
            { label: 'Budget',        value: fmt(stats.budgetTotal), accent: 'text-blue-600' },
            { label: 'Remaining',     value: fmt(Math.max(stats.remaining, 0)),
              accent: stats.remaining < 0 ? 'text-red-600' : 'text-green-600' },
          ].map(s => (
            <div key={s.label} className="card p-4">
              <p className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-1">{s.label}</p>
              <p className={`text-lg font-bold ${s.accent}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 bg-white border border-gray-100 rounded-2xl p-1 mb-6 overflow-x-auto">
          {TABS.map(({ id, label, Icon }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all flex-shrink-0
                ${tab === id ? 'bg-gray-900 text-white' : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'}`}
            >
              <Icon size={14} /> {label}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20 text-gray-400">
            <div className="text-center">
              <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm">Loading expenses…</p>
            </div>
          </div>
        ) : (
          <>
            {tab === 'overview' && (
              <div className="space-y-5">
                <div className="card p-5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-gray-700">Recent expenses</h3>
                    <button onClick={() => setTab('expenses')} className="text-xs text-blue-600 hover:underline">
                      View all →
                    </button>
                  </div>
                  {recentExpenses.length === 0
                    ? <p className="text-sm text-gray-400 text-center py-6">No expenses this month yet</p>
                    : <ExpenseList expenses={recentExpenses} onDelete={deleteExpense} />
                  }
                </div>
                <MonthlyChart expenses={expenses} />
              </div>
            )}
            {tab === 'expenses' && (
              <div className="card p-5">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-gray-700">All expenses ({expenses.length})</h3>
                </div>
                <ExpenseList expenses={expenses} onDelete={deleteExpense} />
              </div>
            )}
            {tab === 'charts' && <MonthlyChart expenses={expenses} />}
            {tab === 'budget' && (
              <BudgetTracker expenses={expenses} budgets={budgets} onUpdateBudget={updateBudget} />
            )}
          </>
        )}
      </div>

      {showModal && (
        <div
          className="fixed inset-0 bg-black/40 z-50 flex items-end sm:items-center justify-center p-4"
          onClick={e => e.target === e.currentTarget && setShowModal(false)}
        >
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl">
            <AddExpenseForm
              onAdd={addExpense}
              onClose={() => setShowModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  )
}

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'morning'
  if (h < 17) return 'afternoon'
  return 'evening'
}
