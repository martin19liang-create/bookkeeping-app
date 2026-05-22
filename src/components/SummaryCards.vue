<script setup lang="ts">
import { formatMoney } from '../utils/format'

defineProps<{
  income: number
  expense: number
  balance: number
}>()
</script>

<template>
  <div class="summary-cards">
    <div class="summary-card card-income">
      <div class="card-label">收入</div>
      <div class="card-value">{{ formatMoney(income) }}</div>
    </div>
    <div class="summary-card card-expense">
      <div class="card-label">支出</div>
      <div class="card-value">{{ formatMoney(expense) }}</div>
    </div>
    <div class="summary-card card-balance">
      <div class="card-label">结余</div>
      <div class="card-value">{{ formatMoney(balance) }}</div>
    </div>
  </div>
</template>

<style scoped>
.summary-cards {
  display: flex;
  gap: 10px;
  padding: 0 16px;
  margin: 8px 0;
}

.summary-card {
  flex: 1;
  padding: 14px 10px;
  border-radius: 12px;
  text-align: center;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.04);
}

.card-label {
  font-size: 12px;
  color: #86909C;
  margin-bottom: 6px;
}

.card-value {
  font-size: 17px;
  font-weight: 600;
  font-family: 'SF Mono', 'Menlo', 'Monaco', monospace;
}

.card-income .card-value {
  color: #52C41A;
}

.card-expense .card-value {
  color: #FF4D4F;
}

.card-balance .card-value {
  color: #1677FF;
}
</style>
