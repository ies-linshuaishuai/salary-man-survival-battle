<script setup lang="ts">
import { computed } from 'vue'
import type { SkillConfig } from '@/types/game.types'

const props = defineProps<{
  skill: SkillConfig | null | undefined
  slotNumber: number
  isOnCooldown: boolean
  remainingCooldown: number
}>()

const cooldownPercentage = computed(() => {
  if (!props.skill || !props.isOnCooldown) return 0
  return (props.remainingCooldown / (props.skill.cooldown / 1000)) * 100
})

const cooldownText = computed(() => {
  if (!props.isOnCooldown) return ''
  return props.remainingCooldown.toFixed(1)
})

const keyHint = computed(() => {
  const keys = ['Q', 'E', 'R']
  return keys[props.slotNumber - 1] || props.slotNumber.toString()
})
</script>

<template>
  <div class="skill-slot" :class="{ 'on-cooldown': isOnCooldown, empty: !skill }">
    <div v-if="skill" class="skill-content">
      <div class="skill-icon">{{ skill.icon }}</div>
      <div v-if="isOnCooldown" class="cooldown-overlay">
        <div class="cooldown-fill" :style="{ height: `${cooldownPercentage}%` }"></div>
        <span class="cooldown-text">{{ cooldownText }}</span>
      </div>
    </div>
    <div class="slot-number">{{ keyHint }}</div>
    <div v-if="skill" class="skill-tooltip">
      <div class="tooltip-name">{{ skill.name }}</div>
      <div class="tooltip-desc">{{ skill.description }}</div>
      <div class="tooltip-cd">CD: {{ skill.cooldown / 1000 }}s</div>
    </div>
  </div>
</template>

<style scoped>
.skill-slot {
  position: relative;
  width: 50px;
  height: 50px;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.1);
  border: 2px solid rgba(0, 255, 136, 0.5);
  cursor: pointer;
  transition: all 0.2s ease;
}

.skill-slot:hover {
  border-color: #00ff88;
  transform: translateY(-3px);
}

.skill-slot.empty {
  border-color: rgba(255, 255, 255, 0.2);
  cursor: default;
}

.skill-slot.on-cooldown {
  opacity: 0.7;
}

.skill-content {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  border-radius: 8px;
}

.skill-icon {
  font-size: 24px;
  z-index: 1;
}

.cooldown-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  background: rgba(0, 0, 0, 0.5);
  border-radius: 8px;
}

.cooldown-fill {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.6);
  transition: height 0.1s linear;
}

.cooldown-text {
  font-size: 14px;
  font-weight: bold;
  color: #ffffff;
  z-index: 2;
}

.slot-number {
  position: absolute;
  bottom: -8px;
  right: -8px;
  width: 18px;
  height: 18px;
  background: #1a1a2e;
  border: 1px solid #00ff88;
  border-radius: 4px;
  font-size: 10px;
  font-weight: bold;
  color: #00ff88;
  display: flex;
  align-items: center;
  justify-content: center;
}

.skill-tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  background: rgba(26, 26, 46, 0.95);
  border: 1px solid rgba(0, 255, 136, 0.3);
  border-radius: 8px;
  padding: 10px;
  min-width: 150px;
  opacity: 0;
  visibility: hidden;
  transition: all 0.2s ease;
  margin-bottom: 10px;
  z-index: 100;
}

.skill-slot:hover .skill-tooltip {
  opacity: 1;
  visibility: visible;
}

.tooltip-name {
  font-size: 14px;
  font-weight: bold;
  color: #00ff88;
  margin-bottom: 5px;
}

.tooltip-desc {
  font-size: 12px;
  color: #aaaaaa;
  margin-bottom: 5px;
}

.tooltip-cd {
  font-size: 11px;
  color: #00aaff;
}
</style>
