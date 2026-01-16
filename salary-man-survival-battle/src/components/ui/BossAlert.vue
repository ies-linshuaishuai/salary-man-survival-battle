<script setup lang="ts">
import { computed } from 'vue'
import { useGameStore } from '@/stores/gameStore'
import { getBossSurgeMessage } from '@/game/entities/Boss'

const store = useGameStore()

const alertMessage = computed(() => {
  if (!store.currentBossId) return ''
  return getBossSurgeMessage(store.currentBossId)
})

const bossEmoji = computed(() => {
  switch (store.currentBossId) {
    case 'phone_maniac':
      return '📱'
    case 'group_master':
      return '👥'
    case 'deadline_demon':
      return '⏰'
    default:
      return '👔'
  }
})
</script>

<template>
  <Transition name="alert">
    <div v-if="store.surgeWarningActive" class="boss-alert">
      <div class="alert-content">
        <div class="alert-icon">{{ bossEmoji }}</div>
        <div class="alert-text">
          <div class="alert-warning">⚠ 警告 ⚠</div>
          <div class="alert-message">{{ alertMessage }}</div>
        </div>
        <div class="alert-icon">{{ bossEmoji }}</div>
      </div>
      <div class="alert-illustration">
        <!-- 预留插画位置 -->
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.boss-alert {
  position: absolute;
  top: 100px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 200;
}

.alert-content {
  display: flex;
  align-items: center;
  gap: 20px;
  background: linear-gradient(135deg, rgba(255, 0, 0, 0.9), rgba(200, 0, 0, 0.9));
  border-radius: 15px;
  padding: 15px 30px;
  box-shadow: 0 0 30px rgba(255, 0, 0, 0.5);
  animation: shake 0.3s ease-in-out infinite;
}

.alert-icon {
  font-size: 40px;
  animation: bounce 0.5s ease-in-out infinite;
}

.alert-text {
  text-align: center;
}

.alert-warning {
  font-size: 14px;
  color: #ffff00;
  font-weight: bold;
  letter-spacing: 2px;
  margin-bottom: 5px;
}

.alert-message {
  font-size: 20px;
  font-weight: bold;
  color: #ffffff;
  text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}

.alert-illustration {
  /* 预留插画位置 */
  margin-top: 10px;
}

/* 动画 */
@keyframes shake {
  0%,
  100% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-5px);
  }
  75% {
    transform: translateX(5px);
  }
}

@keyframes bounce {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.2);
  }
}

/* 进入/离开动画 */
.alert-enter-active {
  animation: alertIn 0.3s ease-out;
}

.alert-leave-active {
  animation: alertOut 0.3s ease-in;
}

@keyframes alertIn {
  from {
    opacity: 0;
    transform: translateX(-50%) translateY(-30px) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
}

@keyframes alertOut {
  from {
    opacity: 1;
    transform: translateX(-50%) translateY(0) scale(1);
  }
  to {
    opacity: 0;
    transform: translateX(-50%) translateY(-30px) scale(0.8);
  }
}
</style>
