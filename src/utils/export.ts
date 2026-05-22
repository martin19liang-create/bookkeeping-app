import { db } from '../db'

export async function exportData(): Promise<string> {
  const categories = await db.categories.toArray()
  const transactions = await db.transactions.toArray()
  const budgets = await db.budgets.toArray()

  const data = {
    version: 1,
    exportedAt: new Date().toISOString(),
    categories,
    transactions,
    budgets,
  }

  return JSON.stringify(data, null, 2)
}

export async function importData(jsonStr: string): Promise<{ success: boolean; message: string }> {
  try {
    const data = JSON.parse(jsonStr)

    if (!data.version || !data.categories || !data.transactions) {
      return { success: false, message: '数据格式不正确' }
    }

    await db.transaction('rw', db.categories, db.transactions, db.budgets, async () => {
      await db.categories.clear()
      await db.transactions.clear()
      await db.budgets.clear()

      if (data.categories.length > 0) {
        await db.categories.bulkAdd(data.categories)
      }
      if (data.transactions.length > 0) {
        await db.transactions.bulkAdd(data.transactions)
      }
      if (data.budgets && data.budgets.length > 0) {
        await db.budgets.bulkAdd(data.budgets)
      }
    })

    return { success: true, message: `成功导入 ${data.transactions.length} 条记录` }
  } catch {
    return { success: false, message: '导入失败，请检查文件格式' }
  }
}

export function downloadJSON(data: string, filename: string) {
  const blob = new Blob([data], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}
