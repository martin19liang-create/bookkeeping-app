<script setup lang="ts">
import { useRouter, useRoute } from 'vue-router'

const router = useRouter()
const route = useRoute()

const tabs = [
  { name: 'home', label: '首页', icon: 'home-o' },
  { name: 'add', label: '记账', icon: 'add-o' },
  { name: 'stats', label: '统计', icon: 'chart-trending-o' },
  { name: 'me', label: '我的', icon: 'user-o' },
]

function go(name: string) {
  router.push({ name })
}

function isActive(name: string) {
  return route.name === name
}
</script>

<template>
  <div class="tab-bar">
    <div
      v-for="tab in tabs"
      :key="tab.name"
      class="tab-item"
      :class="{ active: isActive(tab.name), 'center-btn': tab.name === 'add' }"
      @click="go(tab.name)"
    >
      <div v-if="tab.name === 'add'" class="center-btn-inner">
        <van-icon name="add" size="24" color="#fff" />
      </div>
      <template v-else>
        <van-icon :name="tab.icon" :size="22" />
        <span class="label">{{ tab.label }}</span>
      </template>
    </div>
  </div>
</template>

<style scoped>
.tab-bar {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  height: 50px;
  background: #fff;
  display: flex;
  align-items: center;
  justify-content: space-around;
  box-shadow: 0 -2px 10px rgba(0, 0, 0, 0.05);
  z-index: 100;
  padding-bottom: env(safe-area-inset-bottom);
}

.tab-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex: 1;
  height: 100%;
  cursor: pointer;
  color: #86909C;
  transition: color 0.2s;
}

.tab-item.active {
  color: #1677FF;
}

.tab-item .label {
  font-size: 10px;
  margin-top: 2px;
}

.center-btn {
  position: relative;
  top: -10px;
}

.center-btn-inner {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  background: #1677FF;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 4px 12px rgba(22, 119, 255, 0.3);
}
</style>
