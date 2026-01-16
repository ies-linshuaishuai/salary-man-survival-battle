// ============================================================
// 打工人实体 - 玩家实体创建和管理
// ============================================================

import type { PlayerState, Position, PlayerConfig } from '@/types/game.types'
import { getPlayerConfig } from '@/config/players.config'
import { GAME_CONFIG } from '@/config/game.config'

export function createPlayer(configId: string): PlayerState | null {
  const config = getPlayerConfig(configId)
  if (!config) return null

  return {
    configId,
    position: { ...GAME_CONFIG.playerStartPosition },
    health: config.baseHealth,
    maxHealth: config.baseHealth,
    speed: config.baseSpeed,
    level: 1,
    experience: 0,
    wisdomPoints: 0,
    activeEffects: [],
    learnedSkills: [...(config.startingSkills || [])],
    skillCooldowns: new Map(),
    invincibleUntil: 0,
  }
}

export function getPlayerDisplayEmoji(player: PlayerState): string {
  const config = getPlayerConfig(player.configId)
  return config?.emoji || '🧑‍💼'
}

export function getPlayerDisplayName(player: PlayerState): string {
  const config = getPlayerConfig(player.configId)
  return config?.name || '打工人'
}

export function isPlayerInvincible(player: PlayerState): boolean {
  return player.invincibleUntil > performance.now()
}

export function getPlayerSpeed(player: PlayerState): number {
  // 检查减速效果
  const slowEffect = player.activeEffects.find((e) => e.type === 'slow')
  if (slowEffect && slowEffect.value) {
    return player.speed * slowEffect.value
  }
  return player.speed
}

export function getPlayerHealthRatio(player: PlayerState): number {
  return player.health / player.maxHealth
}

export function clampPlayerPosition(position: Position, padding: number = 20): Position {
  return {
    x: Math.max(padding, Math.min(GAME_CONFIG.canvasWidth - padding, position.x)),
    y: Math.max(padding, Math.min(GAME_CONFIG.canvasHeight - padding, position.y)),
  }
}

export function getPlayerCollisionRadius(): number {
  return 15
}

export function applyKnockback(player: PlayerState, direction: Position, force: number): void {
  player.position.x += direction.x * force
  player.position.y += direction.y * force

  // 确保不超出边界
  player.position = clampPlayerPosition(player.position)
}
