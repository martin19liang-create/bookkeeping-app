<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { showToast, showConfirmDialog } from 'vant'
import dayjs from 'dayjs'
import { useCategoryStore } from '../stores/category'
import { useBudgetStore } from '../stores/budget'
import { getCurrentMonth } from '../utils/format'
import { exportData, importData, downloadJSON } from '../utils/export'
import type { Category, BudgetItem } from '../db'

const categoryStore = useCategoryStore()
const budgetStore = useBudgetStore()

const currentMonth = ref(getCurrentMonth())
const currentTab = ref('budget')

// Budget management
const totalBudget = ref(0)
const categoryBudgets = ref<BudgetItem[]>([])

// Category management
const editingCategory = ref<Category | null>(null)
const showCategoryForm = ref(false)
const editCategoryName = ref('')
const editCategoryIcon = ref('📦')
const editCategoryType = ref<'expense' | 'income'>('expense')

const EMOJI_LIST = [
  '🍜', '🚗', '🛒', '🏠', '📱', '💊', '🎓', '🎮', '👗', '🎁', '✈️', '📦',
  '💰', '📈', '💻', '📚', '🏥', '🎬', '☕', '🍺', '🎂', '💄', '🐱', '🐶',
  '🌿', '🏋️', '🎵', '📷', '✏️', '🔧', '💡', '❤️', '⭐', '🔥', '🌈', '🎯',
]

onMounted(async () => {
  await loadBudget()
})

async function loadBudget() {
  await budgetStore.loadMonth(currentMonth.value)
  const b = budgetStore.currentBudget
  totalBudget.value = b?.totalBudget || 0
  categoryBudgets.value = b?.categoryBudgets || []
}

async function saveBudget() {
  const items = categoryStore.expenseCategories.map(cat => {
    const existing = categoryBudgets.value.find(item => item.categoryId === cat.id)
    return {
      categoryId: cat.id!,
      amount: existing?.amount || 0,
    }
  })

  await budgetStore.save(currentMonth.value, totalBudget.value, items)
  showToast('预算已保存')
}

// Category operations
function startAddCategory(type: 'expense' | 'income') {
  editingCategory.value = null
  editCategoryName.value = ''
  editCategoryIcon.value = type === 'expense' ? '📦' : '💰'
  editCategoryType.value = type
  showCategoryForm.value = true
}

function startEditCategory(cat: Category) {
  editingCategory.value = cat
  editCategoryName.value = cat.name
  editCategoryIcon.value = cat.icon
  editCategoryType.value = cat.type
  showCategoryForm.value = true
}

async function saveCategory() {
  if (!editCategoryName.value.trim()) {
    showToast('请输入分类名称')
    return
  }

  if (editingCategory.value) {
    await categoryStore.update(editingCategory.value.id!, {
      name: editCategoryName.value,
      icon: editCategoryIcon.value,
    })
  } else {
    await categoryStore.add({
      name: editCategoryName.value,
      type: editCategoryType.value,
      icon: editCategoryIcon.value,
      sortOrder: 99,
      isDefault: false,
    })
  }

  showCategoryForm.value = false
  showToast(editingCategory.value ? '已更新' : '已添加')
}

async function deleteCategory(cat: Category) {
  if (cat.isDefault) {
    showToast('预设分类不可删除')
    return
  }

  try {
    await showConfirmDialog({
      title: '确认删除',
      message: `确定删除「${cat.name}」分类？`,
      confirmButtonColor: '#FF4D4F',
    })
    await categoryStore.remove(cat.id!)
    showToast('已删除')
  } catch (err: any) {
    showToast(err.message || '删除失败')
  }
}

// Data management
async function handleExport() {
  const data = await exportData()
  const filename = `记账备份_${dayjs().format('YYYY-MM-DD')}.json`
  downloadJSON(data, filename)
  showToast('导出成功')
}

async function handleImport() {
  try {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'

    input.onchange = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return

      try {
        await showConfirmDialog({
          title: '确认导入',
          message: '导入将覆盖当前所有数据，确定继续吗？',
          confirmButtonColor: '#FF4D4F',
        })
      } catch {
        return
      }

      const text = await file.text()
      const result = await importData(text)
      showToast(result.message)

      if (result.success) {
        await categoryStore.load()
        await loadBudget()
      }
    }

    input.click()
  } catch {
    showToast('导入取消')
  }
}

async function handleClear() {
  try {
    await showConfirmDialog({
      title: '危险操作',
      message: '确认清空所有数据？此操作不可恢复！',
      confirmButtonColor: '#FF4D4F',
      confirmButtonText: '确认清空',
    })
    await showConfirmDialog({
      title: '再次确认',
      message: '数据清空后将无法恢复，确定吗？',
      confirmButtonColor: '#FF4D4F',
      confirmButtonText: '最终确认',
    })
    // Import empty data
    const emptyData = JSON.stringify({
      version: 1,
      exportedAt: new Date().toISOString(),
      categories: [],
      transactions: [],
      budgets: [],
    })
    await importData(emptyData)
    await categoryStore.load()
    await loadBudget()
    showToast('所有数据已清空')
  } catch {
    // cancelled
  }
}
</script>

<template>
  <div class="me-page">
    <!-- Tab switch -->
    <div class="tab-switch">
      <div
        class="tab-btn"
        :class="{ active: currentTab === 'budget' }"
        @click="currentTab = 'budget'"
      >
        预算管理
      </div>
      <div
        class="tab-btn"
        :class="{ active: currentTab === 'categories' }"
        @click="currentTab = 'categories'"
      >
        分类管理
      </div>
      <div
        class="tab-btn"
        :class="{ active: currentTab === 'data' }"
        @click="currentTab = 'data'"
      >
        数据管理
      </div>
    </div>

    <!-- Budget Management -->
    <div v-if="currentTab === 'budget'" class="tab-content">
      <div class="budget-card">
        <div class="budget-row">
          <span class="budget-label">{{ currentMonth.replace('-', '年') + '月总预算' }}</span>
          <input
            v-model.number="totalBudget"
            type="number"
            class="budget-input"
            placeholder="0.00"
            step="0.01"
            min="0"
          />
        </div>

        <div class="budget-subtitle">分类预算</div>
        <div v-for="cat in categoryStore.expenseCategories" :key="cat.id" class="budget-row sub">
          <span class="budget-label">
            <span class="cat-icon-small">{{ cat.icon }}</span>
            {{ cat.name }}
          </span>
          <input
            :value="categoryBudgets.find(b => b.categoryId === cat.id)?.amount || 0"
            @input="(e: Event) => {
              const val = parseFloat((e.target as HTMLInputElement).value) || 0
              const idx = categoryBudgets.findIndex(b => b.categoryId === cat.id)
              if (idx >= 0) categoryBudgets[idx].amount = val
              else categoryBudgets.push({ categoryId: cat.id!, amount: val })
            }"
            type="number"
            class="budget-input small"
            placeholder="0"
            step="0.01"
            min="0"
          />
        </div>

        <van-button type="primary" block round @click="saveBudget" style="margin-top: 16px;">
          保存预算
        </van-button>
      </div>
    </div>

    <!-- Category Management -->
    <div v-if="currentTab === 'categories'" class="tab-content">
      <!-- Expense categories -->
      <div class="category-group">
        <div class="group-header">
          <span class="group-title">支出分类</span>
          <van-button size="small" icon="plus" round plain @click="startAddCategory('expense')">
            添加
          </van-button>
        </div>
        <div class="category-list">
          <div v-for="cat in categoryStore.expenseCategories" :key="cat.id" class="category-row">
            <span class="cat-icon-display">{{ cat.icon }}</span>
            <span class="cat-name-display">{{ cat.name }}</span>
            <div class="cat-actions">
              <van-button size="mini" icon="edit" plain @click="startEditCategory(cat)" />
              <van-button
                v-if="!cat.isDefault"
                size="mini"
                icon="delete-o"
                type="danger"
                plain
                @click="deleteCategory(cat)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Income categories -->
      <div class="category-group">
        <div class="group-header">
          <span class="group-title">收入分类</span>
          <van-button size="small" icon="plus" round plain @click="startAddCategory('income')">
            添加
          </van-button>
        </div>
        <div class="category-list">
          <div v-for="cat in categoryStore.incomeCategories" :key="cat.id" class="category-row">
            <span class="cat-icon-display">{{ cat.icon }}</span>
            <span class="cat-name-display">{{ cat.name }}</span>
            <div class="cat-actions">
              <van-button size="mini" icon="edit" plain @click="startEditCategory(cat)" />
              <van-button
                v-if="!cat.isDefault"
                size="mini"
                icon="delete-o"
                type="danger"
                plain
                @click="deleteCategory(cat)"
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Data Management -->
    <div v-if="currentTab === 'data'" class="tab-content">
      <div class="data-card">
        <div class="data-item" @click="handleExport">
          <van-icon name="down" size="20" color="#1677FF" />
          <span>导出数据备份</span>
          <van-icon name="arrow" size="14" color="#C9CDD4" />
        </div>
        <div class="data-item" @click="handleImport">
          <van-icon name="up" size="20" color="#52C41A" />
          <span>导入数据恢复</span>
          <van-icon name="arrow" size="14" color="#C9CDD4" />
        </div>
        <div class="data-item danger" @click="handleClear">
          <van-icon name="delete-o" size="20" color="#FF4D4F" />
          <span>清空所有数据</span>
          <van-icon name="arrow" size="14" color="#C9CDD4" />
        </div>
      </div>

      <div class="about-section">
        <p class="about-app">个人记账 v1.0</p>
        <p class="about-sub">数据安全存储在你的设备上</p>
      </div>
    </div>

    <!-- Category Form Dialog -->
    <van-dialog
      v-model:show="showCategoryForm"
      :title="editingCategory ? '编辑分类' : '添加分类'"
      show-cancel-button
      @confirm="saveCategory"
    >
      <div class="category-form">
        <div class="emoji-picker">
          <span class="emoji-label">图标</span>
          <div class="emoji-grid">
            <span
              v-for="emoji in EMOJI_LIST"
              :key="emoji"
              class="emoji-item"
              :class="{ selected: editCategoryIcon === emoji }"
              @click="editCategoryIcon = emoji"
            >
              {{ emoji }}
            </span>
          </div>
        </div>
        <van-field
          v-model="editCategoryName"
          label="名称"
          placeholder="输入分类名称"
        />
      </div>
    </van-dialog>
  </div>
</template>

<style scoped>
.me-page {
  padding-bottom: 16px;
}

.tab-switch {
  display: flex;
  background: #fff;
  padding: 8px 16px;
  gap: 8px;
}

.tab-btn {
  flex: 1;
  text-align: center;
  padding: 8px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  background: #F2F3F5;
  color: #4E5969;
  transition: all 0.2s;
}

.tab-btn.active {
  background: #1677FF;
  color: #fff;
}

.tab-content {
  padding: 12px 16px;
}

/* Budget */
.budget-card {
  background: #fff;
  border-radius: 12px;
  padding: 16px;
}

.budget-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F2F3F5;
}

.budget-row.sub {
  padding: 8px 0;
}

.budget-label {
  font-size: 14px;
  color: #1A1A1A;
  display: flex;
  align-items: center;
  gap: 6px;
}

.cat-icon-small {
  font-size: 16px;
}

.budget-subtitle {
  font-size: 13px;
  font-weight: 600;
  color: #86909C;
  padding: 12px 0 4px;
}

.budget-input {
  width: 120px;
  text-align: right;
  border: 1px solid #E5E6EB;
  border-radius: 8px;
  padding: 6px 10px;
  font-size: 14px;
  font-family: 'SF Mono', 'Menlo', monospace;
  outline: none;
}

.budget-input.small {
  width: 100px;
  font-size: 13px;
}

.budget-input:focus {
  border-color: #1677FF;
}

/* Categories */
.category-group {
  background: #fff;
  border-radius: 12px;
  padding: 12px;
  margin-bottom: 12px;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
}

.group-title {
  font-size: 14px;
  font-weight: 600;
  color: #1A1A1A;
}

.category-list {
  display: flex;
  flex-direction: column;
}

.category-row {
  display: flex;
  align-items: center;
  padding: 10px 0;
  border-bottom: 1px solid #F7F8FA;
}

.category-row:last-child {
  border-bottom: none;
}

.cat-icon-display {
  font-size: 22px;
  margin-right: 10px;
}

.cat-name-display {
  flex: 1;
  font-size: 14px;
}

.cat-actions {
  display: flex;
  gap: 6px;
}

/* Data */
.data-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.data-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 16px;
  border-bottom: 1px solid #F2F3F5;
  cursor: pointer;
  transition: background 0.15s;
}

.data-item:active {
  background: #F2F3F5;
}

.data-item:last-child {
  border-bottom: none;
}

.data-item span {
  flex: 1;
  font-size: 15px;
}

.about-section {
  text-align: center;
  padding: 30px 0;
}

.about-app {
  font-size: 14px;
  color: #86909C;
}

.about-sub {
  font-size: 12px;
  color: #C9CDD4;
  margin-top: 4px;
}

/* Category Form */
.category-form {
  padding: 16px;
}

.emoji-picker {
  margin-bottom: 12px;
}

.emoji-label {
  font-size: 13px;
  color: #86909C;
  margin-bottom: 8px;
  display: block;
}

.emoji-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.emoji-item {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  border-radius: 8px;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.15s;
}

.emoji-item.selected {
  border-color: #1677FF;
  background: #F0F5FF;
}
</style>
