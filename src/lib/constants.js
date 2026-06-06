export const CATEGORIES = [
  { id: 'food',          label: 'Food & Dining',    color: '#E24B4A', bg: '#FEF2F2' },
  { id: 'transport',     label: 'Transport',         color: '#378ADD', bg: '#EFF6FF' },
  { id: 'shopping',      label: 'Shopping',          color: '#D4537E', bg: '#FDF2F8' },
  { id: 'health',        label: 'Health',            color: '#1D9E75', bg: '#F0FDF4' },
  { id: 'entertainment', label: 'Entertainment',     color: '#BA7517', bg: '#FFFBEB' },
  { id: 'utilities',     label: 'Utilities',         color: '#534AB7', bg: '#F5F3FF' },
  { id: 'education',     label: 'Education',         color: '#0891B2', bg: '#ECFEFF' },
  { id: 'other',         label: 'Other',             color: '#6B7280', bg: '#F9FAFB' },
]

export const PAYMENT_MODES = ['UPI', 'Cash', 'Credit Card', 'Debit Card', 'Net Banking']

export const DEFAULT_BUDGETS = {
  food: 8000, transport: 3000, shopping: 5000,
  health: 2000, entertainment: 2000, utilities: 3000,
  education: 2000, other: 2000,
}

export const getCat = (id) => CATEGORIES.find(c => c.id === id) || CATEGORIES[CATEGORIES.length - 1]

export const fmt = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 0 })
