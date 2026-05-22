<script setup lang="ts">
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { showConfirmDialog } from 'vant'
import type { Transaction, Category } from '../db'
import { formatMoney, formatDate } from '../utils/format'
import { useTransactionStore } from '../stores/transaction'

const props = defineProps<{
  transactions: Transaction[]
  categoryMap: Record<number, Category>
}>()

const router = useRouter()
const transactionStore = useTransactionStore()

// Group transactions by date
const groupedTransactions = computed(() => {
  const groups: { date: string; items: Transaction[] }[] = []
  const seen: Record<string, Transaction[]> = {}

  for (const t of props.transactions) {
    if (!seen[t.date]) {
      seen[t.date] = []
      groups.push({ date: t.date, items: seen[t.date] })
    }
    seen[t.date].push(t)
  }

  // Show max 10 items
  const result: typeof groups = []
  let count = 0
  for (const g of groups) {
    if (count >= 10) break
    result.push({
      date: g.date,
      items: g.items.slice(0, 10 - count),
    })
    count += g.items.length
  }
  return result
})

async function deleteTransaction(id: number) {
  try {
    await showConfirmDialog({
      title: '确认删除',
      message: '删除后无法恢复，确定吗？',
      confirmButtonColor: '#FF4D4F',
    })
    await transactionStore.remove(id)
  } catch {
    // cancelled
  }
}

function goStats(categoryId: number) {
  router.push({ name: 'stats', query: { categoryId: String(categoryId) } })
}

function getCategory(categoryId: number): Category | undefined {
  return props.categoryMap[categoryId]
}
</script>

<template>
  <div class="transaction-list">
    <div v-if="groupedTransactions.length === 0" class="empty">
      <van-icon name="notes-o" size="48" color="#C9CDD4" />
      <p>暂无交易记录</p>
      <p class="sub">点击下方「记账」开始记录</p>
    </div>
    <div v-for="group in groupedTransactions" :key="group.date" class="date-group">
      <div class="date-header">
        <span class="date-label">{{ formatDate(group.date) }}</span>
        <span class="date-summary">
          共{{ group.items.length }}笔
        </span>
      </div>
      <div
        v-for="t in group.items"
        :key="t.id"
        class="transaction-item"
        @click="goStats(t.categoryId)"
      >
        <div class="t-left">
          <span class="t-icon">{{ getCategory(t.categoryId)?.icon || '📦' }}</span>
          <div class="t-info">
            <span class="t-category">{{ getCategory(t.categoryId)?.name || '未知' }}</span>
            <span v-if="t.note" class="t-note">{{ t.note }}</span>
          </div>
        </div>
        <div class="t-right">
          <span class="t-amount" :class="t.type === 'income' ? 'income' : 'expense'">
            {{ t.type === 'income' ? '+' : '-' }}{{ formatMoney(t.amount) }}
          </span>
          <van-button
            size="small"
            icon="delete-o"
            type="danger"
            plain
            round
            class="delete-btn"
            @click.stop="deleteTransaction(t.id!)"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.transaction-list {
  padding: 0 16px;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 0;
  color: #C9CDD4;
}

.empty p {
  margin-top: 12px;
  font-size: 14px;
  color: #86909C;
}

.empty .sub {
  font-size: 12px;
  color: #C9CDD4;
}

.date-group {
  margin-bottom: 16px;
}

.date-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 4px 4px;
}

.date-label {
  font-size: 14px;
  font-weight: 600;
  color: #1A1A1A;
}

.date-summary {
  font-size: 11px;
  color: #C9CDD4;
}

.transaction-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px;
  background: #fff;
  border-radius: 10px;
  margin-bottom: 6px;
  cursor: pointer;
  transition: background 0.15s;
}

.transaction-item:active {
  background: #F2F3F5;
}

.t-left {
  display: flex;
  align-items: center;
  gap: 10px;
}

.t-icon {
  font-size: 24px;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #F2F3F5;
  border-radius: 10px;
}

.t-info {
  display: flex;
  flex-direction: column;
}

.t-category {
  font-size: 14px;
  font-weight: 500;
}

.t-note {
  font-size: 12px;
  color: #86909C;
  margin-top: 2px;
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.t-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.t-amount {
  font-size: 16px;
  font-weight: 600;
  font-family: 'SF Mono', 'Menlo', monospace;
}

.t-amount.income {
  color: #52C41A;
}

.t-amount.expense {
  color: #FF4D4F;
}

.delete-btn {
  opacity: 0;
  transition: opacity 0.2s;
}

.transaction-item:hover .delete-btn {
  opacity: 1;
}
</style>
