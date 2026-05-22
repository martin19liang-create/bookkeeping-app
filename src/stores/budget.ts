import { defineStore } from 'pinia'
import { db, type Budget, type BudgetItem } from '../db'

export const useBudgetStore = defineStore('budget', {
  state: () => ({
    currentBudget: null as Budget | null,
  }),

  actions: {
    async loadMonth(month: string) {
      const budget = await db.budgets.where('month').equals(month).first()
      this.currentBudget = budget || null
    },

    async save(month: string, totalBudget: number, categoryBudgets: BudgetItem[]) {
      const existing = await db.budgets.where('month').equals(month).first()
      if (existing?.id) {
        await db.budgets.update(existing.id, { totalBudget, categoryBudgets })
        this.currentBudget = { ...existing, totalBudget, categoryBudgets }
      } else {
        const id = await db.budgets.add({ month, totalBudget, categoryBudgets })
        this.currentBudget = { id, month, totalBudget, categoryBudgets }
      }
    },
  },
})
