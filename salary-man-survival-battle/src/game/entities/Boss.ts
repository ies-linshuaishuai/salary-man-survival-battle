// ============================================================
// 领导实体 - Boss 创建和管理
// ============================================================

import type { BossInstance, BossConfig, Position } from '@/types/game.types'
import { getBossConfig } from '@/config/bosses.config'
import { GAME_CONFIG } from '@/config/game.config'

export function createBoss(configId: string): BossInstance | null {
  const config = getBossConfig(configId)
  if (!config) return null

  return {
    configId,
    position: {
      x: GAME_CONFIG.canvasWidth / 2,
      y: 80,
    },
    lastFireTime: 0,
    isSurging: false,
    surgeStartTime: 0,
    lastSurgeTime: 0,
    comboTimer: 0,
  }
}

export function getBossDisplayInfo(boss: BossInstance): { name: string; emoji: string } {
  const config = getBossConfig(boss.configId)
  return {
    name: config?.name || '领导',
    emoji: getBossEmoji(boss.configId),
  }
}

export function getBossEmoji(configId: string): string {
  switch (configId) {
    case 'phone_maniac':
      return '📱'
    case 'group_master':
      return '👥'
    case 'deadline_demon':
      return '⏰'
    default:
      return '👔'
  }
}

export function shouldBossSurge(
  boss: BossInstance,
  config: BossConfig,
  playerHealthPercent: number,
): boolean {
  const now = performance.now()

  // 检查冷却
  if (now - boss.lastSurgeTime < config.surgeCondition.cooldown) {
    return false
  }

  // 如果已经在冲击中，不触发新的冲击
  if (boss.isSurging) {
    return false
  }

  const condition = config.surgeCondition

  switch (condition.type) {
    case 'time':
      // 基于时间触发
      const timeSinceLastSurge = now - boss.lastSurgeTime
      return timeSinceLastSurge >= (condition.threshold || 15) * 1000

    case 'health':
      // 基于玩家血量触发
      return playerHealthPercent <= (condition.threshold || 50)

    case 'combo':
      // 基于玩家连续无伤时间触发
      return boss.comboTimer >= (condition.threshold || 8) * 1000

    case 'random':
      // 基于随机概率触发（每秒检测一次）
      const probability = condition.probability || 0.1
      return Math.random() < probability / 60 // 每帧的概率

    default:
      return false
  }
}

export function isSurgeEnded(boss: BossInstance, config: BossConfig): boolean {
  if (!boss.isSurging) return false
  return performance.now() - boss.surgeStartTime >= config.surgeDuration
}

export function getFireRate(boss: BossInstance, config: BossConfig): number {
  // 根据领导特性调整发射频率
  let fireRate = boss.isSurging ? config.surgeFireRate : config.fireRate

  for (const trait of config.traits) {
    if (trait.type === 'aggressive' && trait.value) {
      fireRate /= trait.value // 更激进 = 更短间隔
    }
    if (trait.type === 'patient' && trait.value) {
      fireRate *= trait.value // 更有耐心 = 更长间隔
    }
  }

  return fireRate
}

export function getRandomBulletId(config: BossConfig): string {
  const bullets = config.bullets
  return bullets[Math.floor(Math.random() * bullets.length)] || bullets[0] || ''
}

export function updateBossPosition(boss: BossInstance, time: number): void {
  // 领导可以有简单的左右移动
  const amplitude = 100
  const speed = 0.001
  boss.position.x = GAME_CONFIG.canvasWidth / 2 + Math.sin(time * speed) * amplitude
}

export function getBossSurgeMessage(configId: string): string {
  switch (configId) {
    case 'phone_maniac':
      return '电话狂魔发动了「夺命连环Call」！'
    case 'group_master':
      return '群聊大师发动了「全员@轰炸」！'
    case 'deadline_demon':
      return '进度催命发动了「DDL最后通牒」！'
    default:
      return '领导发怒了！'
  }
}
