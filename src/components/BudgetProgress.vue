<script setup lang="ts">
import { computed } from 'vue'
import { formatMoney } from '../utils/format'

const props = defineProps<{
  spent: number
  budget: number
}>()

const percentage = computed(() => {
  if (props.budget <= 0) return 0
  return Math.min((props.spent / props.budget) * 100, 100)
})

const status = computed(() => {
  const p = percentage.value
  if (p >= 100) return 'over'
  if (p >= 80) return 'warning'
  return 'normal'
})
</script>

<template>
  <div class="budget-progress" v-if="budget > 0">
    <div class="progress-header">
      <span class="progress-label">预算</span>
      <span class="progress-amount">
        {{ formatMoney(spent) }} / {{ formatMoney(budget) }}
      </span>
    </div>
    <div class="progress-bar">
      <div class="progress-track">
        <div
          class="progress-fill"
          :class="status"
          :style="{ width: percentage + '%' }"
        />
      </div>
      <span class="progress-percent" :class="status">
        {{ percentage.toFixed(0) }}%
      </span>
    </div>
    <div v-if="status === 'over'" class="progress-warn over">
      已超出预算 {{ formatMoney(spent - budget) }}
    </div>
    <div v-else-if="status === 'warning'" class="progress-warn warning">
      预算使用已超过 80%
    </div>
  </div>
</template>

<style scoped>
.budget-progress {
  padding: 12px 16px;
  margin: 0 16px 8px;
  background: #fff;
  border-radius: 12px;
}

.progress-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.progress-label {
  font-size: 12px;
  color: #86909C;
}

.progress-amount {
  font-size: 13px;
  font-weight: 500;
  font-family: 'SF Mono', 'Menlo', monospace;
}

.progress-bar {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-track {
  flex: 1;
  height: 6px;
  background: #E5E6EB;
  border-radius: 3px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  border-radius: 3px;
  transition: width 0.5s ease;
}

.progress-fill.normal {
  background: linear-gradient(90deg, #52C41A, #73D13D);
}

.progress-fill.warning {
  background: linear-gradient(90deg, #FAAD14, #FFC53D);
}

.progress-fill.over {
  background: linear-gradient(90deg, #FF4D4F, #FF7875);
}

.progress-percent {
  font-size: 12px;
  font-weight: 600;
  min-width: 36px;
  text-align: right;
}

.progress-percent.normal {
  color: #52C41A;
}

.progress-percent.warning {
  color: #FAAD14;
}

.progress-percent.over {
  color: #FF4D4F;
}

.progress-warn {
  font-size: 11px;
  margin-top: 6px;
}

.progress-warn.warning {
  color: #FAAD14;
}

.progress-warn.over {
  color: #FF4D4F;
}
</style>
