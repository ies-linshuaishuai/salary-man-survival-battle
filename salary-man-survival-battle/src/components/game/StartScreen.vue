<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getAllPlayerConfigs } from '@/config/players.config'

const emit = defineEmits<{
  start: []
}>()

const store = useGameStore()
const players = getAllPlayerConfigs()

const selectedPlayer = computed(() => {
  return players.find((p) => p.id === store.selectedPlayerId)
})

function selectPlayer(playerId: string) {
  store.selectPlayer(playerId)
}

function startGame() {
  emit('start')
}
</script>

<template>
  <div class="start-screen">
    <div class="title-section">
      <h1 class="title">打工人生存战</h1>
      <p class="subtitle">躲避领导的各种攻击，活到下班！</p>
    </div>

    <div class="player-select">
      <h2>选择角色</h2>
      <div class="player-list">
        <div
          v-for="player in players"
          :key="player.id"
          class="player-card"
          :class="{ selected: player.id === store.selectedPlayerId }"
          @click="selectPlayer(player.id)"
        >
          <div class="player-emoji">{{ player.emoji }}</div>
          <div class="player-name">{{ player.name }}</div>
          <div class="player-stats">
            <span>❤ {{ player.baseHealth }}</span>
            <span>⚡ {{ player.baseSpeed }}</span>
          </div>
          <div v-if="player.passive" class="player-passive">
            {{ player.passive.description }}
          </div>
        </div>
      </div>
    </div>

    <div class="controls-info">
      <h3>操作说明</h3>
      <div class="control-list">
        <div class="control-item">
          <span class="key">WASD / 方向键</span>
          <span class="desc">移动</span>
        </div>
        <div class="control-item">
          <span class="key">鼠标 / 触摸</span>
          <span class="desc">控制位置</span>
        </div>
        <div class="control-item">
          <span class="key">1/2/3 或 Q/E/R</span>
          <span class="desc">使用技能</span>
        </div>
        <div class="control-item">
          <span class="key">ESC / P</span>
          <span class="desc">暂停</span>
        </div>
      </div>
    </div>

    <button class="start-button" @click="startGame">开始游戏</button>
  </div>
</template>

<style scoped>
.start-screen {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #ffffff;
  text-align: center;
}

.title-section {
  margin-bottom: 30px;
}

.title {
  font-size: 48px;
  color: #00ff88;
  margin: 0;
  text-shadow: 0 0 20px rgba(0, 255, 136, 0.5);
}

.subtitle {
  font-size: 18px;
  color: #888888;
  margin-top: 10px;
}

.player-select {
  margin-bottom: 30px;
}

.player-select h2 {
  font-size: 20px;
  margin-bottom: 15px;
  color: #aaaaaa;
}

.player-list {
  display: flex;
  gap: 15px;
  flex-wrap: wrap;
  justify-content: center;
}

.player-card {
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid transparent;
  border-radius: 12px;
  padding: 15px;
  width: 140px;
  cursor: pointer;
  transition: all 0.3s ease;
}

.player-card:hover {
  background: rgba(255, 255, 255, 0.15);
  transform: translateY(-3px);
}

.player-card.selected {
  border-color: #00ff88;
  background: rgba(0, 255, 136, 0.1);
}

.player-emoji {
  font-size: 36px;
  margin-bottom: 8px;
}

.player-name {
  font-size: 16px;
  font-weight: bold;
  margin-bottom: 5px;
}

.player-stats {
  font-size: 12px;
  color: #888888;
  display: flex;
  justify-content: center;
  gap: 10px;
  margin-bottom: 5px;
}

.player-passive {
  font-size: 11px;
  color: #00ff88;
  margin-top: 5px;
}

.controls-info {
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 20px;
  margin-bottom: 30px;
}

.controls-info h3 {
  font-size: 16px;
  margin-bottom: 15px;
  color: #aaaaaa;
}

.control-list {
  display: flex;
  flex-wrap: wrap;
  gap: 15px;
  justify-content: center;
}

.control-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 5px;
}

.key {
  background: rgba(255, 255, 255, 0.1);
  padding: 5px 10px;
  border-radius: 5px;
  font-size: 12px;
  font-family: monospace;
}

.desc {
  font-size: 12px;
  color: #888888;
}

.start-button {
  background: linear-gradient(135deg, #00ff88, #00cc66);
  border: none;
  border-radius: 30px;
  padding: 15px 50px;
  font-size: 20px;
  font-weight: bold;
  color: #1a1a2e;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.3);
}

.start-button:hover {
  transform: scale(1.05);
  box-shadow: 0 0 30px rgba(0, 255, 136, 0.5);
}
</style>
