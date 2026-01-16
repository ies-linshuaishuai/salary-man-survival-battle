<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getGameEngine, destroyGameEngine } from '@/game/core/GameEngine'
import GameCanvas from '@/components/game/GameCanvas.vue'
import StartScreen from '@/components/game/StartScreen.vue'
import GameOverScreen from '@/components/game/GameOverScreen.vue'
import SkillPanel from '@/components/game/SkillPanel.vue'
import BottomHUD from '@/components/game/BottomHUD.vue'
import BossAlert from '@/components/ui/BossAlert.vue'

const store = useGameStore()

const showStartScreen = computed(() => store.gameState === 'idle')
const showGameOver = computed(() => store.gameState === 'game_over')
const showSkillPanel = computed(() => store.gameState === 'skill_select')
const showHUD = computed(() =>
  ['playing', 'paused', 'skill_select'].includes(store.gameState),
)

function handleStartGame() {
  const engine = getGameEngine()
  engine.start()
}

function handleRestart() {
  store.resetGame()
}

function handleSkillPanelClose() {
  store.resumeGame()
}

onUnmounted(() => {
  destroyGameEngine()
})
</script>

<template>
  <div class="main-view">
    <div class="game-container">
      <!-- 游戏画布 -->
      <GameCanvas />

      <!-- 开始界面 -->
      <Transition name="fade">
        <div v-if="showStartScreen" class="overlay">
          <StartScreen @start="handleStartGame" />
        </div>
      </Transition>

      <!-- 游戏结束界面 -->
      <Transition name="fade">
        <GameOverScreen v-if="showGameOver" @restart="handleRestart" />
      </Transition>

      <!-- 技能选择面板 -->
      <Transition name="fade">
        <SkillPanel v-if="showSkillPanel" @close="handleSkillPanelClose" />
      </Transition>

      <!-- 领导冲击警告 -->
      <BossAlert />

      <!-- 底部状态栏 -->
      <Transition name="slide-up">
        <BottomHUD v-if="showHUD" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.main-view {
  width: 100vw;
  height: 100vh;
  background: #0d0d1a;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
}

.game-container {
  position: relative;
  width: 800px;
  height: 600px;
  max-width: 100%;
  max-height: 100%;
}

.overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(26, 26, 46, 0.95);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 50;
}

/* 过渡动画 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

.slide-up-enter-active,
.slide-up-leave-active {
  transition: all 0.3s ease;
}

.slide-up-enter-from,
.slide-up-leave-to {
  transform: translateY(100%);
  opacity: 0;
}
</style>
