<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getGameEngine, destroyGameEngine } from '@/game/core/GameEngine'

const canvasRef = ref<HTMLCanvasElement | null>(null)
const store = useGameStore()

onMounted(() => {
  if (canvasRef.value) {
    const engine = getGameEngine()
    engine.init(canvasRef.value)
  }
})

onUnmounted(() => {
  destroyGameEngine()
})

function handleCanvasClick() {
  if (store.gameState === 'idle') {
    const engine = getGameEngine()
    engine.start()
  } else if (store.gameState === 'game_over') {
    store.resetGame()
  }
}

function handleKeyDown(e: KeyboardEvent) {
  if (store.gameState === 'game_over') {
    store.resetGame()
  }
}
</script>

<template>
  <div class="canvas-container" @keydown="handleKeyDown" tabindex="0">
    <canvas
      ref="canvasRef"
      class="game-canvas"
      @click="handleCanvasClick"
    ></canvas>
  </div>
</template>

<style scoped>
.canvas-container {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 100%;
  height: 100%;
  outline: none;
}

.game-canvas {
  max-width: 100%;
  max-height: 100%;
  border-radius: 8px;
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.3);
  cursor: pointer;
}
</style>
