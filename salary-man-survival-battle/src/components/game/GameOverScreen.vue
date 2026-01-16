<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'

const emit = defineEmits<{
  restart: []
}>()

const store = useGameStore()

const stats = computed(() => ({
  survivalTime: store.survivalTimeFormatted,
  score: store.score,
  level: store.player?.level || 1,
  skillsLearned: store.player?.learnedSkills.length || 0,
}))
</script>

<template>
  <div class="game-over-screen">
    <div class="game-over-content">
      <h1 class="title">下班失败</h1>
      <p class="subtitle">你被领导的攻势击倒了...</p>

      <div class="stats-container">
        <div class="stat-item">
          <span class="stat-icon">⏱</span>
          <span class="stat-label">存活时间</span>
          <span class="stat-value">{{ stats.survivalTime }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">🏆</span>
          <span class="stat-label">最终得分</span>
          <span class="stat-value">{{ stats.score }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">⭐</span>
          <span class="stat-label">达到等级</span>
          <span class="stat-value">Lv.{{ stats.level }}</span>
        </div>
        <div class="stat-item">
          <span class="stat-icon">📚</span>
          <span class="stat-label">学会技能</span>
          <span class="stat-value">{{ stats.skillsLearned }}</span>
        </div>
      </div>

      <div class="buttons">
        <button class="restart-button" @click="emit('restart')">再来一次</button>
      </div>

      <p class="tip">提示：学会更多技能，巧妙躲避攻击，争取更长的存活时间！</p>
    </div>
  </div>
</template>

<style scoped>
.game-over-screen {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.9);
  z-index: 100;
}

.game-over-content {
  text-align: center;
  color: #ffffff;
  padding: 40px;
}

.title {
  font-size: 56px;
  color: #ff4444;
  margin: 0;
  text-shadow: 0 0 30px rgba(255, 68, 68, 0.5);
}

.subtitle {
  font-size: 18px;
  color: #888888;
  margin: 15px 0 40px;
}

.stats-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px;
  max-width: 400px;
  margin: 0 auto 40px;
}

.stat-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 12px;
  padding: 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.stat-icon {
  font-size: 28px;
}

.stat-label {
  font-size: 12px;
  color: #888888;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #00ff88;
}

.buttons {
  margin-bottom: 30px;
}

.restart-button {
  background: linear-gradient(135deg, #ff6666, #ff4444);
  border: none;
  border-radius: 30px;
  padding: 15px 50px;
  font-size: 20px;
  font-weight: bold;
  color: #ffffff;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(255, 68, 68, 0.3);
}

.restart-button:hover {
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(255, 68, 68, 0.5);
}

.tip {
  font-size: 14px;
  color: #666666;
  max-width: 400px;
  margin: 0 auto;
}
</style>
