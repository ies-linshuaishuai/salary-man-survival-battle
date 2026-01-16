<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getAffordableSkills, getSkillConfig } from '@/config/skills.config'

const emit = defineEmits<{
  close: []
}>()

const store = useGameStore()

const availableSkills = computed(() => {
  if (!store.player) return []
  return getAffordableSkills(store.player.wisdomPoints, store.player.learnedSkills)
})

const learnedSkills = computed(() => {
  if (!store.player) return []
  return store.player.learnedSkills.map((id) => getSkillConfig(id)).filter(Boolean)
})

function learnSkill(skillId: string) {
  const skill = getSkillConfig(skillId)
  if (!skill || !store.player) return

  if (store.spendWisdomPoints(skill.cost)) {
    store.learnSkill(skillId)
  }
}

function closePanel() {
  emit('close')
  store.resumeGame()
}
</script>

<template>
  <div class="skill-panel-overlay">
    <div class="skill-panel">
      <div class="panel-header">
        <h2>升级！选择技能</h2>
        <div class="wisdom-points">
          <span class="points-icon">💡</span>
          <span class="points-value">悟性点: {{ store.player?.wisdomPoints || 0 }}</span>
        </div>
      </div>

      <div class="panel-content">
        <div v-if="availableSkills.length > 0" class="available-skills">
          <h3>可学习技能</h3>
          <div class="skill-grid">
            <div
              v-for="skill in availableSkills"
              :key="skill.id"
              class="skill-card"
              :class="{ affordable: (store.player?.wisdomPoints || 0) >= skill.cost }"
              @click="learnSkill(skill.id)"
            >
              <div class="skill-icon">{{ skill.icon }}</div>
              <div class="skill-info">
                <div class="skill-name">{{ skill.name }}</div>
                <div class="skill-desc">{{ skill.description }}</div>
                <div class="skill-meta">
                  <span class="skill-cost">💡 {{ skill.cost }}</span>
                  <span class="skill-cd">⏱ {{ skill.cooldown / 1000 }}s</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div v-else class="no-skills">
          <p>暂无可学习的技能</p>
          <p class="hint">继续努力积累悟性点！</p>
        </div>

        <div v-if="learnedSkills.length > 0" class="learned-skills">
          <h3>已学技能</h3>
          <div class="learned-list">
            <div v-for="skill in learnedSkills" :key="skill!.id" class="learned-item">
              <span class="learned-icon">{{ skill!.icon }}</span>
              <span class="learned-name">{{ skill!.name }}</span>
            </div>
          </div>
        </div>
      </div>

      <div class="panel-footer">
        <button class="continue-button" @click="closePanel">继续游戏</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.skill-panel-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.8);
  z-index: 100;
}

.skill-panel {
  background: linear-gradient(135deg, #1a1a2e, #16213e);
  border-radius: 20px;
  padding: 30px;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 0 40px rgba(0, 255, 136, 0.2);
  border: 1px solid rgba(0, 255, 136, 0.3);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
  padding-bottom: 15px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.panel-header h2 {
  margin: 0;
  color: #00ff88;
  font-size: 24px;
}

.wisdom-points {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(255, 221, 0, 0.1);
  padding: 8px 15px;
  border-radius: 20px;
}

.points-icon {
  font-size: 20px;
}

.points-value {
  color: #ffdd00;
  font-weight: bold;
}

.panel-content h3 {
  color: #aaaaaa;
  font-size: 14px;
  margin: 0 0 15px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.skill-grid {
  display: grid;
  gap: 15px;
  margin-bottom: 25px;
}

.skill-card {
  display: flex;
  gap: 15px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 12px;
  padding: 15px;
  cursor: pointer;
  transition: all 0.3s ease;
  border: 2px solid transparent;
  opacity: 0.5;
}

.skill-card.affordable {
  opacity: 1;
  border-color: rgba(0, 255, 136, 0.3);
}

.skill-card.affordable:hover {
  background: rgba(0, 255, 136, 0.1);
  border-color: #00ff88;
  transform: translateX(5px);
}

.skill-icon {
  font-size: 36px;
  width: 50px;
  height: 50px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 10px;
}

.skill-info {
  flex: 1;
}

.skill-name {
  font-size: 18px;
  font-weight: bold;
  color: #ffffff;
  margin-bottom: 5px;
}

.skill-desc {
  font-size: 13px;
  color: #888888;
  margin-bottom: 8px;
}

.skill-meta {
  display: flex;
  gap: 15px;
  font-size: 12px;
}

.skill-cost {
  color: #ffdd00;
}

.skill-cd {
  color: #00aaff;
}

.no-skills {
  text-align: center;
  padding: 30px;
  color: #888888;
}

.no-skills .hint {
  font-size: 14px;
  color: #666666;
  margin-top: 10px;
}

.learned-skills {
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.learned-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.learned-item {
  display: flex;
  align-items: center;
  gap: 8px;
  background: rgba(0, 255, 136, 0.1);
  padding: 8px 15px;
  border-radius: 20px;
}

.learned-icon {
  font-size: 18px;
}

.learned-name {
  font-size: 14px;
  color: #00ff88;
}

.panel-footer {
  margin-top: 25px;
  text-align: center;
}

.continue-button {
  background: linear-gradient(135deg, #00ff88, #00cc66);
  border: none;
  border-radius: 25px;
  padding: 12px 40px;
  font-size: 16px;
  font-weight: bold;
  color: #1a1a2e;
  cursor: pointer;
  transition: all 0.3s ease;
}

.continue-button:hover {
  transform: scale(1.05);
  box-shadow: 0 0 20px rgba(0, 255, 136, 0.4);
}
</style>
