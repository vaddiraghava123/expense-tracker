import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { DEFAULT_BUDGETS } from '../lib/constants'

export function useExpenses(userId) {
  const [expenses, setExpenses] = useState([])
  const [budgets, setBudgets] = useState(DEFAULT_BUDGETS)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchExpenses = useCallback(async () => {
    if (!userId) return
    setLoading(true)
    const { data, error } = await supabase
      .from('expenses')
      .select('*')
      .eq('user_id', userId)
      .order('date', { ascending: false })
    if (error) setError(error.message)
    else setExpenses(data || [])
    setLoading(false)
  }, [userId])

  const fetchBudgets = useCallback(async () => {
    if (!userId) return
    const { data } = await supabase
      .from('budgets')
      .select('*')
      .eq('user_id', userId)
    if (data && data.length) {
      const map = { ...DEFAULT_BUDGETS }
      data.forEach(b => { map[b.category] = Number(b.amount) })
      setBudgets(map)
    }
  }, [userId])

  useEffect(() => {
    fetchExpenses()
    fetchBudgets()
  }, [fetchExpenses, fetchBudgets])

  const addExpense = async (exp) => {
    const { data, error } = await supabase
      .from('expenses')
      .insert({ ...exp, user_id: userId })
      .select()
      .single()
    if (error) throw error
    setExpenses(prev => [data, ...prev])
    return data
  }

  const deleteExpense = async (id) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id)
    if (error) throw error
    setExpenses(prev => prev.filter(e => e.id !== id))
  }

  const updateBudget = async (category, amount) => {
    const { error } = await supabase
      .from('budgets')
      .upsert({ user_id: userId, category, amount }, { onConflict: 'user_id,category' })
    if (error) throw error
    setBudgets(prev => ({ ...prev, [category]: Number(amount) }))
  }

  return { expenses, budgets, loading, error, addExpense, deleteExpense, updateBudget, refetch: fetchExpenses }
}
