import { useState } from 'react'
import { CATEGORIES, PAYMENT_MODES } from '../lib/constants'
import { PlusCircle, X } from 'lucide-react'

const today = () => new Date().toISOString().split('T')[0]

export default function AddExpenseForm({ onAdd, onClose }) {
  const [form, setForm] = useState({
    description: '', amount: '', category: 'food',
    date: today(), payment: 'UPI',
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.description.trim()) { setError('Description is required'); return }
    if (!form.amount || Number(form.amount) <= 0) { setError('Enter a valid amount'); return }
    setError(''); setLoading(true)
    try {
      await onAdd({ ...form, amount: Number(form.amount) })
      setForm({ description: '', amount: '', category: 'food', date: today(), payment: 'UPI' })
      onClose?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-base font-semibold text-gray-900">Add Expense</h3>
        {onClose && (
          <button type="button" onClick={onClose} className="btn-ghost p-1">
            <X size={16} />
          </button>
        )}
      </div>

      {error && <p className="text-xs text-red-600 bg-red-50 rounded-lg px-3 py-2">{error}</p>}

      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <label className="label">Description</label>
          <input className="input" placeholder="e.g. Lunch at Irani Cafe"
            value={form.description} onChange={e => set('description', e.target.value)} />
        </div>
        <div>
          <label className="label">Amount (₹)</label>
          <input className="input" type="number" min="0" step="1" placeholder="0"
            value={form.amount} onChange={e => set('amount', e.target.value)} />
        </div>
        <div>
          <label className="label">Date</label>
          <input className="input" type="date" max={today()}
            value={form.date} onChange={e => set('date', e.target.value)} />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={form.category} onChange={e => set('category', e.target.value)}>
            {CATEGORIES.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="label">Payment</label>
          <select className="input" value={form.payment} onChange={e => set('payment', e.target.value)}>
            {PAYMENT_MODES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>

      <button type="submit" className="btn-primary w-full flex items-center justify-center gap-2" disabled={loading}>
        <PlusCircle size={16} />
        {loading ? 'Adding…' : 'Add Expense'}
      </button>
    </form>
  )
}
