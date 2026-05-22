<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { showToast } from 'vant'
import dayjs from 'dayjs'
import { useCategoryStore } from '../stores/category'
import { useTransactionStore } from '../stores/transaction'
import NumKeyboard from '../components/NumKeyboard.vue'
import CategoryGrid from '../components/CategoryGrid.vue'

const router = useRouter()
const categoryStore = useCategoryStore()
const transactionStore = useTransactionStore()

const recordType = ref<'expense' | 'income'>('expense')
const amount = ref('')
const selectedCategoryId = ref<number | null>(null)
const note = ref('')
const date = ref(dayjs().format('YYYY-MM-DD'))
const dateText = ref('今天')
const saving = ref(false)

// Recent category usage for sorting
const sortedExpenseCategories = computed(() => {
  const cats = [...categoryStore.expenseCategories]
  // Just return sorted by sortOrder for now
  return cats
})

const sortedIncomeCategories = computed(() => {
  return categoryStore.incomeCategories
})

const currentCategories = computed(() => {
  return recordType.value === 'expense'
    ? sortedExpenseCategories.value
    : sortedIncomeCategories.value
})

// Auto-select first category
function autoSelectFirst() {
  const cats = currentCategories.value
  if (cats.length > 0 && !selectedCategoryId.value) {
    const existing = cats.find(c => c.id === selectedCategoryId.value)
    if (!existing) {
      selectedCategoryId.value = cats[0].id!
    }
  }
}

onMounted(() => {
  autoSelectFirst()
})

function handleInput(key: string) {
  if (key === '.' && amount.value.includes('.')) return
  if (amount.value.includes('.')) {
    const parts = amount.value.split('.')
    if (parts[1] && parts[1].length >= 2) return
  }
  if (amount.value === '0' && key !== '.') {
    amount.value = key
    return
  }
  amount.value += key
}

function handleDelete() {
  amount.value = amount.value.slice(0, -1)
}

function switchType(type: 'expense' | 'income') {
  recordType.value = type
  selectedCategoryId.value = null
  autoSelectFirst()
}

function selectCategory(id: number) {
  selectedCategoryId.value = id
}

const datePickerVisible = ref(false)
const pickerDate = ref([String(dayjs().year()), String(dayjs().month() + 1), String(dayjs().date())])

function showDatePickerPopup() {
  pickerDate.value = date.value.split('-')
  datePickerVisible.value = true
}

function onDateConfirm(value: { selectedValues: string[] }) {
  const [y, m, d] = value.selectedValues
  const dateStr = `${y}-${m.padStart(2, '0')}-${d.padStart(2, '0')}`
  date.value = dateStr
  const today = dayjs().format('YYYY-MM-DD')
  const yesterday = dayjs().subtract(1, 'day').format('YYYY-MM-DD')
  if (dateStr === today) dateText.value = '今天'
  else if (dateStr === yesterday) dateText.value = '昨天'
  else dateText.value = `${parseInt(m)}月${parseInt(d)}日`
  datePickerVisible.value = false
}

async function save() {
  if (!amount.value || parseFloat(amount.value) <= 0) {
    showToast('请输入金额')
    return
  }
  if (!selectedCategoryId.value) {
    showToast('请选择分类')
    return
  }

  saving.value = true
  try {
    const numAmount = parseFloat(parseFloat(amount.value).toFixed(2))

    await transactionStore.add({
      type: recordType.value,
      amount: numAmount,
      categoryId: selectedCategoryId.value,
      note: note.value || undefined,
      date: date.value,
    })

    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10)
    }

    showToast({
      message: '保存成功',
      icon: 'success',
      duration: 1000,
    })

    // Reset and go home
    amount.value = ''
    note.value = ''
    date.value = dayjs().format('YYYY-MM-DD')
    dateText.value = '今天'
    router.push({ name: 'home' })
  } catch (err) {
    showToast('保存失败')
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="add-record">
    <!-- Type switch -->
    <div class="type-switch">
      <div
        class="type-btn expense"
        :class="{ active: recordType === 'expense' }"
        @click="switchType('expense')"
      >
        支出
      </div>
      <div
        class="type-btn income"
        :class="{ active: recordType === 'income' }"
        @click="switchType('income')"
      >
        收入
      </div>
    </div>

    <!-- Amount input -->
    <div class="amount-section">
      <div class="amount-display">
        <span class="currency">¥</span>
        <span class="amount-value" :class="{ empty: !amount }">
          {{ amount || '0' }}
        </span>
      </div>
      <div class="meta-row">
        <div class="date-btn" @click="showDatePickerPopup">
          <van-icon name="calendar-o" size="14" />
          <span>{{ dateText }}</span>
        </div>
      </div>
    </div>

    <!-- Category selection -->
    <div class="category-section">
      <div class="section-label">选择分类</div>
      <CategoryGrid
        :categories="currentCategories"
        :selected-id="selectedCategoryId"
        @select="selectCategory"
      />
    </div>

    <!-- Note input -->
    <div class="note-section">
      <van-field
        v-model="note"
        placeholder="添加备注（可选）"
        :border="false"
        clearable
      />
    </div>

    <!-- Save button -->
    <div class="save-section">
      <van-button
        type="primary"
        block
        round
        :loading="saving"
        @click="save"
      >
        保存
      </van-button>
    </div>

    <!-- Custom Keyboard -->
    <NumKeyboard
      @input="handleInput"
      @delete="handleDelete"
      @confirm="save"
    />

    <!-- Date Picker Popup -->
    <van-popup v-model:show="datePickerVisible" position="bottom" round>
      <van-date-picker
        v-model="pickerDate"
        title="选择日期"
        :min-date="new Date(2020, 0, 1)"
        :max-date="new Date()"
        @confirm="onDateConfirm"
        @cancel="datePickerVisible = false"
      />
    </van-popup>
  </div>
</template>

<style scoped>
.add-record {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #F7F8FA;
}

.type-switch {
  display: flex;
  padding: 12px 16px;
  gap: 12px;
  background: #fff;
}

.type-btn {
  flex: 1;
  padding: 10px;
  text-align: center;
  border-radius: 8px;
  font-size: 15px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  background: #F2F3F5;
  color: #4E5969;
}

.type-btn.active {
  color: #fff;
}

.type-btn.expense.active {
  background: #FF4D4F;
  box-shadow: 0 2px 8px rgba(255, 77, 79, 0.3);
}

.type-btn.income.active {
  background: #52C41A;
  box-shadow: 0 2px 8px rgba(82, 196, 26, 0.3);
}

.amount-section {
  padding: 20px 16px 10px;
  background: #fff;
  margin-bottom: 8px;
}

.amount-display {
  text-align: center;
  padding: 10px 0;
}

.currency {
  font-size: 28px;
  font-weight: 600;
  color: #1A1A1A;
  margin-right: 4px;
}

.amount-value {
  font-size: 48px;
  font-weight: 700;
  font-family: 'SF Mono', 'Menlo', 'Monaco', monospace;
  word-break: break-all;
}

.amount-value.empty {
  color: #C9CDD4;
}

.meta-row {
  display: flex;
  justify-content: center;
  margin-top: 8px;
}

.date-btn {
  display: flex;
  align-items: center;
  gap: 4px;
  padding: 6px 14px;
  background: #F2F3F5;
  border-radius: 20px;
  font-size: 13px;
  color: #4E5969;
  cursor: pointer;
}

.category-section {
  padding: 0 16px 12px;
  background: #fff;
  margin-bottom: 8px;
}

.section-label {
  font-size: 13px;
  color: #86909C;
  padding: 12px 0 8px;
}

.note-section {
  background: #fff;
  margin-bottom: 0;
}

.save-section {
  padding: 12px 16px;
  background: #fff;
  margin-bottom: 0;
}

.save-section :deep(.van-button) {
  height: 44px;
  font-size: 16px;
  font-weight: 600;
}
</style>
