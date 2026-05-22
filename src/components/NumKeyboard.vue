<script setup lang="ts">
const emit = defineEmits<{
  input: [value: string]
  delete: []
  confirm: []
}>()

const keys = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['.', '0', 'ok'],
]

function handleKey(key: string) {
  if (key === 'ok') {
    emit('confirm')
  } else {
    emit('input', key)
  }
}

// Long press backspace
let backspaceTimer: ReturnType<typeof setInterval> | null = null

function startBackspace() {
  if (backspaceTimer) return
  emit('delete')
  backspaceTimer = setInterval(() => {
    emit('delete')
  }, 80)
}

function stopBackspace() {
  if (backspaceTimer) {
    clearInterval(backspaceTimer)
    backspaceTimer = null
  }
}
</script>

<template>
  <div class="num-keyboard">
    <div v-for="(row, ri) in keys" :key="ri" class="keyboard-row">
      <div
        v-for="key in row"
        :key="key"
        class="key"
        :class="{
          'key-ok': key === 'ok',
          'key-dot': key === '.',
        }"
        @click="handleKey(key)"
      >
        <template v-if="key === 'ok'">
          <span class="ok-text">确定</span>
        </template>
        <template v-else>
          {{ key }}
        </template>
      </div>
    </div>
    <!-- Backspace row -->
    <div class="keyboard-row">
      <div
        class="key key-backspace"
        @mousedown="startBackspace"
        @mouseup="stopBackspace"
        @mouseleave="stopBackspace"
        @touchstart.prevent="startBackspace"
        @touchend="stopBackspace"
      >
        <van-icon name="delete-o" size="22" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.num-keyboard {
  background: #F2F3F5;
  padding: 8px;
  border-radius: 12px 12px 0 0;
}

.keyboard-row {
  display: flex;
  gap: 8px;
  margin-bottom: 8px;
}

.key {
  flex: 1;
  height: 52px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  border-radius: 8px;
  font-size: 22px;
  font-weight: 500;
  cursor: pointer;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  transition: background 0.15s;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.key:active {
  background: #E5E6EB;
}

.key-ok {
  background: #1677FF;
  color: #fff;
  font-size: 16px;
  font-weight: 600;
}

.key-ok:active {
  background: #0958D9;
}

.key-backspace {
  background: #E5E6EB;
  width: 100%;
  margin-top: 0;
}

.ok-text {
  font-size: 16px;
}
</style>
