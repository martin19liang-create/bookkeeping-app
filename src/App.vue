<script setup lang="ts">
import { onMounted } from 'vue'
import { useCategoryStore } from './stores/category'
import TabBar from './components/TabBar.vue'

const categoryStore = useCategoryStore()

onMounted(async () => {
  await categoryStore.load()
})
</script>

<template>
  <div class="app-container">
    <router-view v-slot="{ Component }">
      <keep-alive>
        <component :is="Component" />
      </keep-alive>
    </router-view>
    <TabBar />
  </div>
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'PingFang SC', 'Hiragino Sans GB',
    'Microsoft YaHei', sans-serif;
  background: #F7F8FA;
  color: #1A1A1A;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

#app {
  height: 100%;
}

.app-container {
  height: 100%;
  padding-bottom: 50px;
  overflow-y: auto;
}

/* Vant overrides */
:root {
  --van-primary-color: #1677FF;
  --van-danger-color: #FF4D4F;
  --van-success-color: #52C41A;
}

/* Safe area for iPhone notch */
@supports (padding-bottom: env(safe-area-inset-bottom)) {
  .app-container {
    padding-bottom: calc(50px + env(safe-area-inset-bottom));
  }
}
</style>
