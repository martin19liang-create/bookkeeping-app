<script setup lang="ts">
import type { Category } from '../db'

const props = defineProps<{
  categories: Category[]
  selectedId: number | null
}>()

const emit = defineEmits<{
  select: [id: number]
}>()

function select(id: number) {
  emit('select', id)
}
</script>

<template>
  <div class="category-grid">
    <div
      v-for="cat in categories"
      :key="cat.id"
      class="category-item"
      :class="{ selected: cat.id === selectedId }"
      @click="select(cat.id!)"
    >
      <span class="cat-icon">{{ cat.icon }}</span>
      <span class="cat-name">{{ cat.name }}</span>
    </div>
    <!-- Empty slots to fill last row -->
    <div
      v-for="i in ((4 - (categories.length % 4)) % 4)"
      :key="'empty-' + i"
      class="category-item empty"
    />
  </div>
</template>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 4px 0;
}

.category-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 12px 4px;
  background: #fff;
  border-radius: 10px;
  border: 2px solid transparent;
  cursor: pointer;
  transition: all 0.2s;
  -webkit-tap-highlight-color: transparent;
}

.category-item.selected {
  border-color: #1677FF;
  background: #F0F5FF;
}

.category-item:active {
  transform: scale(0.95);
}

.category-item.empty {
  visibility: hidden;
}

.cat-icon {
  font-size: 28px;
  margin-bottom: 4px;
}

.cat-name {
  font-size: 12px;
  color: #4E5969;
  text-align: center;
}
</style>
