<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getSkillConfig } from '@/config/skills.config'
import HealthBar from '@/components/ui/HealthBar.vue'
import SkillSlot from '@/components/ui/SkillSlot.vue'

const store = useGameStore()

const playerSkills = computed(() => {
  if (!store.player) return []
  return store.player.learnedSkills.slice(0, 3).map((id, index) => {
    const config = getSkillConfig(id)
    const cooldown = store.player?.skillCooldowns.get(id) || 0
    const now = performance.now()
    const isOnCooldown = cooldown > now
    const remainingCooldown = isOnCooldown ? (cooldown - now) / 1000 : 0

    return {
      id,
      config,
      slot: index + 1,
      isOnCooldown,
      remainingCooldown,
    }
  })
})

const bossInfo = computed(() => {
  return store.currentBossConfig
})
</script>

<template>
  <div class="bottom-hud">
    <div class="hud-left">
      <div class="player-info">
        <div class="player-level">Lv.{{ store.player?.level || 1 }}</div>
        <HealthBar
          :current="store.player?.health || 0"
          :max="store.player?.maxHealth || 100"
        />
        <div class="exp-bar">
          <div class="exp-fill" :style="{ width: `${store.playerExpPercent}%` }"></div>
        </div>
      </div>
    </div>

    <div class="hud-center">
      <div class="skills-container">
        <SkillSlot
          v-for="skill in playerSkills"
          :key="skill.id"
          :skill="skill.config"
          :slot-number="skill.slot"
          :is-on-cooldown="skill.isOnCooldown"
          :remaining-cooldown="skill.remainingCooldown"
        />
        <div v-for="i in (3 - playerSkills.length)" :key="`empty-${i}`" class="empty-slot">
          <span class="empty-slot-number">{{ playerSkills.length + i }}</span>
        </div>
      </div>
    </div>

    <div class="hud-right">
      <div class="game-stats">
        <div class="stat-row">
          <span class="stat-label">时间</span>
          <span class="stat-value">{{ store.survivalTimeFormatted }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">分数</span>
          <span class="stat-value">{{ store.score }}</span>
        </div>
        <div class="stat-row">
          <span class="stat-label">悟性点</span>
          <span class="stat-value wisdom">{{ store.player?.wisdomPoints || 0 }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.bottom-hud {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  height: 80px;
  background: linear-gradient(to top, rgba(0, 0, 0, 0.9), rgba(0, 0, 0, 0.5));
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  z-index: 50;
}

.hud-left {
  flex: 1;
}

.player-info {
  display: flex;
  flex-direction: column;
  gap: 5px;
  max-width: 200px;
}

.player-level {
  font-size: 14px;
  font-weight: bold;
  color: #00ff88;
}

.exp-bar {
  height: 4px;
  background: #333333;
  border-radius: 2px;
  overflow: hidden;
}

.exp-fill {
  height: 100%;
  background: linear-gradient(90deg, #ffdd00, #ffaa00);
  transition: width 0.3s ease;
}

.hud-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.skills-container {
  display: flex;
  gap: 10px;
}

.empty-slot {
  width: 50px;
  height: 50px;
  border: 2px dashed rgba(255, 255, 255, 0.2);
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-slot-number {
  font-size: 18px;
  color: rgba(255, 255, 255, 0.3);
}

.hud-right {
  flex: 1;
  display: flex;
  justify-content: flex-end;
}

.game-stats {
  display: flex;
  flex-direction: column;
  gap: 5px;
  text-align: right;
}

.stat-row {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  font-size: 14px;
}

.stat-label {
  color: #888888;
}

.stat-value {
  color: #ffffff;
  font-weight: bold;
  min-width: 50px;
  text-align: right;
}

.stat-value.wisdom {
  color: #ffdd00;
}
</style>
