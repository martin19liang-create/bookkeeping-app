import { defineStore } from 'pinia'
import { db, type Category } from '../db'
import { seedCategories } from '../db/seeds'

export const useCategoryStore = defineStore('category', {
  state: () => ({
    categories: [] as Category[],
    loaded: false,
  }),

  getters: {
    expenseCategories(state): Category[] {
      return state.categories
        .filter(c => c.type === 'expense')
        .sort((a, b) => a.sortOrder - b.sortOrder)
    },
    incomeCategories(state): Category[] {
      return state.categories
        .filter(c => c.type === 'income')
        .sort((a, b) => a.sortOrder - b.sortOrder)
    },
    categoryMap(state): Record<number, Category> {
      const map: Record<number, Category> = {}
      state.categories.forEach(c => {
        if (c.id) map[c.id] = c
      })
      return map
    },
  },

  actions: {
    async load() {
      await seedCategories()
      this.categories = await db.categories.orderBy('sortOrder').toArray()
      this.loaded = true
    },

    async add(category: Omit<Category, 'id'>) {
      const id = await db.categories.add(category as Category)
      this.categories.push({ ...category, id } as Category)
      return id
    },

    async update(id: number, data: Partial<Category>) {
      await db.categories.update(id, data)
      const idx = this.categories.findIndex(c => c.id === id)
      if (idx !== -1) {
        this.categories[idx] = { ...this.categories[idx], ...data }
      }
    },

    async remove(id: number) {
      // Check if category has transactions
      const count = await db.transactions.where('categoryId').equals(id).count()
      if (count > 0) {
        throw new Error('该分类下有交易记录，无法删除')
      }
      await db.categories.delete(id)
      this.categories = this.categories.filter(c => c.id !== id)
    },

    async updateSortOrder(updates: { id: number; sortOrder: number }[]) {
      await db.transaction('rw', db.categories, async () => {
        for (const u of updates) {
          await db.categories.update(u.id, { sortOrder: u.sortOrder })
        }
      })
    },
  },
})
