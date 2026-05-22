import { defineStore } from 'pinia'
import { db, type Transaction } from '../db'
import { getMonthRange } from '../utils/format'

export const useTransactionStore = defineStore('transaction', {
  state: () => ({
    transactions: [] as Transaction[],
    currentMonth: '',
  }),

  getters: {
    monthlyTransactions(state): Transaction[] {
      if (!state.currentMonth) return state.transactions
      const { start, end } = getMonthRange(state.currentMonth)
      return state.transactions.filter(
        t => t.date >= start && t.date <= end
      )
    },

    monthlySummary(): { income: number; expense: number; balance: number } {
      let income = 0
      let expense = 0
      for (const t of this.monthlyTransactions) {
        if (t.type === 'income') income += t.amount
        else expense += t.amount
      }
      return {
        income,
        expense,
        balance: income - expense,
      }
    },
  },

  actions: {
    async loadMonth(month: string) {
      this.currentMonth = month
      const { start, end } = getMonthRange(month)
      this.transactions = await db.transactions
        .where('date')
        .between(start, end, true, true)
        .reverse()
        .sortBy('createdAt')
    },

    async add(transaction: Omit<Transaction, 'id' | 'createdAt'>) {
      const record = {
        ...transaction,
        createdAt: Date.now(),
      } as Transaction
      const id = await db.transactions.add(record)
      this.transactions.unshift({ ...record, id })
      return id
    },

    async update(id: number, data: Partial<Transaction>) {
      await db.transactions.update(id, data)
      const idx = this.transactions.findIndex(t => t.id === id)
      if (idx !== -1) {
        this.transactions[idx] = { ...this.transactions[idx], ...data }
      }
    },

    async remove(id: number) {
      await db.transactions.delete(id)
      this.transactions = this.transactions.filter(t => t.id !== id)
    },

    // Get category usage count in last 30 days (for sorting)
    async getRecentCategoryUsage(): Promise<Record<number, number>> {
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)
      const since = thirtyDaysAgo.toISOString().split('T')[0]

      const recent = await db.transactions
        .where('date')
        .between(since, '9999-99-99', true, true)
        .toArray()

      const usage: Record<number, number> = {}
      for (const t of recent) {
        usage[t.categoryId] = (usage[t.categoryId] || 0) + 1
      }
      return usage
    },
  },
})
