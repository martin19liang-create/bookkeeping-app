import Dexie, { type Table } from 'dexie'

export interface Category {
  id?: number
  name: string
  type: 'income' | 'expense'
  icon: string
  sortOrder: number
  isDefault: boolean
}

export interface Transaction {
  id?: number
  type: 'income' | 'expense'
  amount: number
  categoryId: number
  note?: string
  date: string
  createdAt: number
}

export interface BudgetItem {
  categoryId: number
  amount: number
}

export interface Budget {
  id?: number
  month: string
  totalBudget: number
  categoryBudgets: BudgetItem[]
}

class BookkeepingDB extends Dexie {
  categories!: Table<Category, number>
  transactions!: Table<Transaction, number>
  budgets!: Table<Budget, number>

  constructor() {
    super('BookkeepingDB')
    this.version(1).stores({
      categories: '++id, type, sortOrder',
      transactions: '++id, type, categoryId, date, createdAt',
      budgets: '++id, month',
    })
  }
}

export const db = new BookkeepingDB()
