import { db, type Category } from './index'

const DEFAULT_EXPENSE_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: '餐饮美食', type: 'expense', icon: '🍜', sortOrder: 0, isDefault: true },
  { name: '交通出行', type: 'expense', icon: '🚗', sortOrder: 1, isDefault: true },
  { name: '日用百货', type: 'expense', icon: '🛒', sortOrder: 2, isDefault: true },
  { name: '住房缴费', type: 'expense', icon: '🏠', sortOrder: 3, isDefault: true },
  { name: '通讯网络', type: 'expense', icon: '📱', sortOrder: 4, isDefault: true },
  { name: '医疗健康', type: 'expense', icon: '💊', sortOrder: 5, isDefault: true },
  { name: '教育学习', type: 'expense', icon: '🎓', sortOrder: 6, isDefault: true },
  { name: '休闲娱乐', type: 'expense', icon: '🎮', sortOrder: 7, isDefault: true },
  { name: '服饰美容', type: 'expense', icon: '👗', sortOrder: 8, isDefault: true },
  { name: '人情社交', type: 'expense', icon: '🎁', sortOrder: 9, isDefault: true },
  { name: '旅行出差', type: 'expense', icon: '✈️', sortOrder: 10, isDefault: true },
  { name: '其他支出', type: 'expense', icon: '📦', sortOrder: 11, isDefault: true },
]

const DEFAULT_INCOME_CATEGORIES: Omit<Category, 'id'>[] = [
  { name: '工资薪酬', type: 'income', icon: '💰', sortOrder: 0, isDefault: true },
  { name: '投资理财', type: 'income', icon: '📈', sortOrder: 1, isDefault: true },
  { name: '奖金红包', type: 'income', icon: '🎁', sortOrder: 2, isDefault: true },
  { name: '其他收入', type: 'income', icon: '📦', sortOrder: 3, isDefault: true },
]

export async function seedCategories() {
  const count = await db.categories.count()
  if (count > 0) return

  await db.categories.bulkAdd([
    ...DEFAULT_EXPENSE_CATEGORIES,
    ...DEFAULT_INCOME_CATEGORIES,
  ])
}
