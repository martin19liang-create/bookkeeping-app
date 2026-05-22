<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import * as echarts from 'echarts/core'
import { BarChart, LineChart, PieChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import { useCategoryStore } from '../stores/category'
import { useTransactionStore } from '../stores/transaction'
import { getCurrentMonth, getMonthRange } from '../utils/format'
import type { EChartsOption } from 'echarts'
import dayjs from 'dayjs'

echarts.use([BarChart, LineChart, PieChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer])

const categoryStore = useCategoryStore()
const transactionStore = useTransactionStore()

const timeMode = ref<'month' | 'year'>('month')
const selectedYear = ref(dayjs().format('YYYY'))
const currentMonth = ref(getCurrentMonth())

// Chart refs
const pieChartRef = ref<HTMLDivElement>()
const barChartRef = ref<HTMLDivElement>()
const trendChartRef = ref<HTMLDivElement>()

let pieChart: echarts.ECharts | null = null
let barChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

// Load all transaction data for statistics
const allTransactions = computed(() => {
  if (timeMode.value === 'month') {
    const { start, end } = getMonthRange(currentMonth.value)
    return transactionStore.transactions.filter(t => t.date >= start && t.date <= end)
  }
  // Year mode - use transactions in the selected year
  return transactionStore.transactions.filter(t => t.date.startsWith(selectedYear.value))
})

// Category expense data
const categoryExpenseData = computed(() => {
  const totals: Record<number, number> = {}
  for (const t of allTransactions.value) {
    if (t.type === 'expense') {
      totals[t.categoryId] = (totals[t.categoryId] || 0) + t.amount
    }
  }
  return Object.entries(totals)
    .map(([catId, amount]) => ({
      name: categoryStore.categoryMap[Number(catId)]?.name || '未知',
      value: amount,
      categoryId: Number(catId),
    }))
    .sort((a, b) => b.value - a.value)
})

function renderPieChart() {
  if (!pieChartRef.value) return
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'item',
      formatter: (params: any) => {
        return `${params.name}: ¥${params.value.toFixed(2)} (${params.percent}%)`
      },
    },
    series: [
      {
        type: 'pie',
        radius: ['45%', '70%'],
        center: ['50%', '55%'],
        avoidLabelOverlap: true,
        itemStyle: {
          borderRadius: 6,
          borderColor: '#fff',
          borderWidth: 2,
        },
        label: {
          show: true,
          formatter: '{b}\n{d}%',
          fontSize: 11,
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 14,
            fontWeight: 'bold',
          },
        },
        data: categoryExpenseData.value,
      },
    ],
    color: ['#1677FF', '#52C41A', '#FAAD14', '#FF4D4F', '#722ED1', '#13C2C2', '#F759AB', '#2F54EB', '#A0D911', '#FA541C'],
  }

  pieChart.setOption(option)
}

function renderBarChart() {
  if (!barChartRef.value) return
  if (!barChart) {
    barChart = echarts.init(barChartRef.value)
  }

  const data = categoryExpenseData.value.slice(0, 10).reverse()

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      formatter: (params: any) => {
        return `${params[0].name}: ¥${parseFloat(params[0].value).toFixed(2)}`
      },
    },
    grid: {
      left: '12%',
      right: '12%',
      top: 10,
      bottom: 20,
    },
    xAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => `¥${value}`,
        fontSize: 10,
      },
    },
    yAxis: {
      type: 'category',
      data: data.map(d => d.name),
      axisLabel: { fontSize: 11 },
    },
    series: [
      {
        type: 'bar',
        data: data.map(d => d.value),
        itemStyle: {
          borderRadius: 4,
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#1677FF' },
            { offset: 1, color: '#69B1FF' },
          ]),
        },
        barMaxWidth: 20,
      },
    ],
  }

  barChart.setOption(option)
}

// Income vs Expense trend
function renderTrendChart() {
  if (!trendChartRef.value) return
  if (!trendChart) {
    trendChart = echarts.init(trendChartRef.value)
  }

  // Last 6 months
  const months: string[] = []
  const incomeData: number[] = []
  const expenseData: number[] = []

  const now = dayjs()
  for (let i = 5; i >= 0; i--) {
    const m = now.subtract(i, 'month').format('YYYY-MM')
    months.push(m.substring(5))
    const { start, end } = getMonthRange(m)

    let income = 0
    let expense = 0
    for (const t of transactionStore.transactions) {
      if (t.date >= start && t.date <= end) {
        if (t.type === 'income') income += t.amount
        else expense += t.amount
      }
    }
    incomeData.push(income)
    expenseData.push(expense)
  }

  const option: EChartsOption = {
    tooltip: {
      trigger: 'axis',
    },
    legend: {
      data: ['收入', '支出'],
      top: 0,
      textStyle: { fontSize: 11 },
    },
    grid: {
      left: '12%',
      right: '10%',
      top: 30,
      bottom: 20,
    },
    xAxis: {
      type: 'category',
      data: months,
    },
    yAxis: {
      type: 'value',
      axisLabel: {
        formatter: (value: number) => `¥${value}`,
        fontSize: 10,
      },
    },
    series: [
      {
        name: '收入',
        type: 'line',
        data: incomeData,
        smooth: true,
        lineStyle: { color: '#52C41A', width: 2 },
        itemStyle: { color: '#52C41A' },
        symbol: 'circle',
        symbolSize: 6,
      },
      {
        name: '支出',
        type: 'line',
        data: expenseData,
        smooth: true,
        lineStyle: { color: '#FF4D4F', width: 2 },
        itemStyle: { color: '#FF4D4F' },
        symbol: 'circle',
        symbolSize: 6,
      },
    ],
  }

  trendChart.setOption(option)
}

// Time mode switching
function switchMode(mode: 'month' | 'year') {
  timeMode.value = mode
}

function prevMonthFn() {
  const [y, m] = currentMonth.value.split('-').map(Number)
  const d = dayjs().year(y).month(m - 1)
  currentMonth.value = d.subtract(1, 'month').format('YYYY-MM')
}

function nextMonthFn() {
  const [y, m] = currentMonth.value.split('-').map(Number)
  const d = dayjs().year(y).month(m - 1)
  const next = d.add(1, 'month')
  if (next.isAfter(dayjs())) return
  currentMonth.value = next.format('YYYY-MM')
}

function prevYear() {
  selectedYear.value = String(Number(selectedYear.value) - 1)
}

function nextYear() {
  const next = String(Number(selectedYear.value) + 1)
  if (Number(next) > dayjs().year()) return
  selectedYear.value = next
}

onMounted(async () => {
  // Load all data
  await transactionStore.loadMonth(getCurrentMonth())
  // Also load recent months for trend
  for (let i = 1; i <= 5; i++) {
    const m = dayjs().subtract(i, 'month').format('YYYY-MM')
    await transactionStore.loadMonth(m)
  }

  setTimeout(() => {
    renderPieChart()
    renderBarChart()
    renderTrendChart()
  }, 300)
})

watch([timeMode, currentMonth, selectedYear], () => {
  setTimeout(() => {
    renderPieChart()
    renderBarChart()
  }, 100)
})

// Resize
const handleResize = () => {
  pieChart?.resize()
  barChart?.resize()
  trendChart?.resize()
}

import { onUnmounted } from 'vue'
window.addEventListener('resize', handleResize)
onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  pieChart?.dispose()
  barChart?.dispose()
  trendChart?.dispose()
})
</script>

<template>
  <div class="stats-page">
    <!-- Time mode switch -->
    <div class="mode-switch">
      <div
        class="mode-btn"
        :class="{ active: timeMode === 'month' }"
        @click="switchMode('month')"
      >
        月
      </div>
      <div
        class="mode-btn"
        :class="{ active: timeMode === 'year' }"
        @click="switchMode('year')"
      >
        年
      </div>
    </div>

    <!-- Time selector -->
    <div class="time-selector" v-if="timeMode === 'month'">
      <van-icon name="arrow-left" size="16" @click="prevMonthFn" />
      <span class="time-label">{{ currentMonth.replace('-', '年') + '月' }}</span>
      <van-icon name="arrow" size="16" :class="{ disabled: currentMonth >= getCurrentMonth() }" @click="nextMonthFn" />
    </div>
    <div class="time-selector" v-else>
      <van-icon name="arrow-left" size="16" @click="prevYear" />
      <span class="time-label">{{ selectedYear }}年</span>
      <van-icon name="arrow" size="16" :class="{ disabled: Number(selectedYear) >= dayjs().year() }" @click="nextYear" />
    </div>

    <!-- Category pie chart -->
    <div v-if="categoryExpenseData.length > 0" class="chart-card">
      <div class="chart-title">支出分类占比</div>
      <div ref="pieChartRef" class="chart-container" style="height: 280px;"></div>
    </div>

    <!-- Category bar chart -->
    <div v-if="categoryExpenseData.length > 0" class="chart-card">
      <div class="chart-title">分类支出排行</div>
      <div ref="barChartRef" class="chart-container" style="height: 300px;"></div>
    </div>

    <!-- Income vs Expense trend -->
    <div class="chart-card">
      <div class="chart-title">收支趋势（近6个月）</div>
      <div ref="trendChartRef" class="chart-container" style="height: 240px;"></div>
    </div>

    <!-- Empty state -->
    <div v-if="categoryExpenseData.length === 0" class="empty">
      <van-icon name="chart-trending-o" size="48" color="#C9CDD4" />
      <p>暂无统计数据</p>
      <p class="sub">记录几笔交易后再来看看</p>
    </div>
  </div>
</template>

<style scoped>
.stats-page {
  padding-bottom: 16px;
}

.mode-switch {
  display: flex;
  justify-content: center;
  gap: 8px;
  padding: 12px 16px;
  background: #fff;
}

.mode-btn {
  padding: 6px 24px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  background: #F2F3F5;
  color: #4E5969;
  transition: all 0.2s;
}

.mode-btn.active {
  background: #1677FF;
  color: #fff;
}

.time-selector {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 16px;
  padding: 8px;
  background: #F7F8FA;
}

.time-label {
  font-size: 15px;
  font-weight: 600;
}

.disabled {
  opacity: 0.3;
  pointer-events: none;
}

.chart-card {
  margin: 8px 16px;
  background: #fff;
  border-radius: 12px;
  padding: 12px;
}

.chart-title {
  font-size: 14px;
  font-weight: 600;
  color: #1A1A1A;
  margin-bottom: 8px;
}

.chart-container {
  width: 100%;
}

.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 80px 0;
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
</style>
