<script setup lang="ts">
import { computed } from 'vue'

const props = defineProps<{
  current: number
  max: number
  showText?: boolean
}>()

const percentage = computed(() => {
  return Math.max(0, Math.min(100, (props.current / props.max) * 100))
})

const healthColor = computed(() => {
  if (percentage.value > 60) return '#00ff88'
  if (percentage.value > 30) return '#ffdd00'
  return '#ff4444'
})

const isLow = computed(() => percentage.value <= 30)
</script>

<template>
  <div class="health-bar" :class="{ low: isLow }">
    <div class="health-bar-bg">
      <div
        class="health-bar-fill"
        :style="{
          width: `${percentage}%`,
          backgroundColor: healthColor,
        }"
      ></div>
    </div>
    <div v-if="showText" class="health-text">
      {{ Math.ceil(current) }} / {{ max }}
    </div>
  </div>
</template>

<style scoped>
.health-bar {
  width: 100%;
}

.health-bar-bg {
  height: 12px;
  background: #333333;
  border-radius: 6px;
  overflow: hidden;
  box-shadow: inset 0 2px 4px rgba(0, 0, 0, 0.3);
}

.health-bar-fill {
  height: 100%;
  transition: width 0.3s ease, background-color 0.3s ease;
  border-radius: 6px;
  box-shadow: 0 0 10px currentColor;
}

.health-bar.low .health-bar-fill {
  animation: pulse 0.5s ease-in-out infinite;
}

.health-text {
  font-size: 11px;
  color: #aaaaaa;
  text-align: center;
  margin-top: 3px;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.6;
  }
}
</style>
