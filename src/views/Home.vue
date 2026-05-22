<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useCategoryStore } from '../stores/category'
import { useTransactionStore } from '../stores/transaction'
import { useBudgetStore } from '../stores/budget'
import { getCurrentMonth, prevMonth, nextMonth } from '../utils/format'
import SummaryCards from '../components/SummaryCards.vue'
import BudgetProgress from '../components/BudgetProgress.vue'
import TransactionList from '../components/TransactionList.vue'

const router = useRouter()
const categoryStore = useCategoryStore()
const transactionStore = useTransactionStore()
const budgetStore = useBudgetStore()

const currentMonth = ref(getCurrentMonth())

onMounted(async () => {
  await loadData()
})

async function loadData() {
  await Promise.all([
    transactionStore.loadMonth(currentMonth.value),
    budgetStore.loadMonth(currentMonth.value),
  ])
}

watch(currentMonth, () => {
  loadData()
})

const monthLabel = computed(() => {
  const [y, m] = currentMonth.value.split('-')
  return `${y}年${parseInt(m)}月`
})

const { income, expense, balance } = transactionStore.monthlySummary

// Pie chart data
const pieData = computed(() => {
  const categoryTotals: Record<number, number> = {}
  for (const t of transactionStore.monthlyTransactions) {
    if (t.type === 'expense') {
      categoryTotals[t.categoryId] = (categoryTotals[t.categoryId] || 0) + t.amount
    }
  }

  return Object.entries(categoryTotals)
    .map(([catId, amount]) => ({
      categoryId: Number(catId),
      name: categoryStore.categoryMap[Number(catId)]?.name || '未知',
      icon: categoryStore.categoryMap[Number(catId)]?.icon || '📦',
      amount,
    }))
    .sort((a, b) => b.amount - a.amount)
})

function goPrevMonth() {
  currentMonth.value = prevMonth(currentMonth.value)
}

function goNextMonth() {
  const next = nextMonth(currentMonth.value)
  const now = getCurrentMonth()
  if (next <= now) {
    currentMonth.value = next
  }
}

function goStats(categoryId?: number) {
  router.push({ name: 'stats', query: categoryId ? { categoryId: String(categoryId) } : {} })
}

const totalCategoryExpense = computed(() =>
  pieData.value.reduce((sum, item) => sum + item.amount, 0)
)

// Budget progress
const budgetSpent = expense
const budgetTotal = computed(() => budgetStore.currentBudget?.totalBudget || 0)
</script>

<template>
  <div class="home-page">
    <!-- Month header -->
    <div class="month-header">
      <van-icon name="arrow-left" size="18" @click="goPrevMonth" />
      <span class="month-label">{{ monthLabel }}</span>
      <van-icon
        name="arrow"
        size="18"
        :class="{ disabled: currentMonth >= getCurrentMonth() }"
        @click="goNextMonth"
      />
    </div>

    <!-- Summary cards -->
    <SummaryCards :income="income" :expense="expense" :balance="balance" />

    <!-- Budget progress -->
    <BudgetProgress
      v-if="budgetTotal > 0"
      :spent="budgetSpent"
      :budget="budgetTotal"
    />

    <!-- Expense pie chart (simple version using CSS circles) -->
    <div v-if="pieData.length > 0" class="pie-section" @click="goStats()">
      <div class="section-title">支出构成</div>
      <div class="pie-items">
        <div
          v-for="item in pieData.slice(0, 6)"
          :key="item.categoryId"
          class="pie-item"
        >
          <span class="pie-icon">{{ item.icon }}</span>
          <span class="pie-name">{{ item.name }}</span>
          <span class="pie-amount">
            ¥{{ item.amount.toFixed(0) }}
          </span>
          <div class="pie-bar-track">
            <div
              class="pie-bar-fill"
              :style="{ width: (item.amount / totalCategoryExpense * 100).toFixed(0) + '%' }"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Transaction list -->
    <div class="section-title">最近交易</div>
    <TransactionList
      :transactions="transactionStore.monthlyTransactions"
      :category-map="categoryStore.categoryMap"
    />
  </div>
</template>

<style scoped>
.home-page {
  padding-bottom: 16px;
}

.month-header {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 12px 16px;
  background: #fff;
}

.month-label {
  font-size: 17px;
  font-weight: 600;
}

.disabled {
  opacity: 0.3;
  pointer-events: none;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  padding: 12px 16px 8px;
  color: #1A1A1A;
}

.pie-section {
  margin: 8px 16px;
  background: #fff;
  border-radius: 12px;
  padding: 4px 12px 12px;
  cursor: pointer;
}

.pie-items {
  padding: 0 4px;
}

.pie-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.pie-icon {
  font-size: 18px;
  width: 28px;
  text-align: center;
}

.pie-name {
  font-size: 13px;
  color: #4E5969;
  min-width: 56px;
}

.pie-amount {
  font-size: 13px;
  font-weight: 500;
  font-family: 'SF Mono', 'Menlo', monospace;
  min-width: 60px;
  text-align: right;
}

.pie-bar-track {
  flex: 1;
  height: 4px;
  background: #F2F3F5;
  border-radius: 2px;
  overflow: hidden;
}

.pie-bar-fill {
  height: 100%;
  background: #1677FF;
  border-radius: 2px;
  transition: width 0.5s ease;
}
</style>
