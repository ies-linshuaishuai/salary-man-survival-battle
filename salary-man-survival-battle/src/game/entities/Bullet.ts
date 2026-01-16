// ============================================================
// 弹幕实体 - 弹幕创建和管理
// ============================================================

import type { BulletInstance, BulletConfig, Position, Velocity } from '@/types/game.types'
import { getBulletConfig } from '@/config/bullets.config'

let bulletIdCounter = 0

export function createBullet(
  configId: string,
  position: Position,
  velocity: Velocity,
  angle: number = 0,
): BulletInstance | null {
  const config = getBulletConfig(configId)
  if (!config) return null

  return {
    id: `bullet_${++bulletIdCounter}`,
    configId,
    position: { ...position },
    velocity: { ...velocity },
    angle,
    createdAt: performance.now(),
  }
}

export function createBulletWithTarget(
  configId: string,
  position: Position,
  targetPosition: Position,
  speedMultiplier: number = 1,
): BulletInstance | null {
  const config = getBulletConfig(configId)
  if (!config) return null

  const dx = targetPosition.x - position.x
  const dy = targetPosition.y - position.y
  const distance = Math.sqrt(dx * dx + dy * dy)

  if (distance === 0) {
    return createBullet(configId, position, { x: 0, y: config.speed * speedMultiplier })
  }

  const normalizedX = dx / distance
  const normalizedY = dy / distance
  const speed = config.speed * speedMultiplier

  const angle = Math.atan2(dy, dx)

  return createBullet(
    configId,
    position,
    {
      x: normalizedX * speed,
      y: normalizedY * speed,
    },
    angle,
  )
}

export function createBulletWithAngle(
  configId: string,
  position: Position,
  angle: number,
  speedMultiplier: number = 1,
): BulletInstance | null {
  const config = getBulletConfig(configId)
  if (!config) return null

  const speed = config.speed * speedMultiplier

  return createBullet(
    configId,
    position,
    {
      x: Math.cos(angle) * speed,
      y: Math.sin(angle) * speed,
    },
    angle,
  )
}

export function updateBulletPosition(bullet: BulletInstance, deltaTime: number): void {
  const dt = deltaTime / 16.67 // 标准化到 60fps
  bullet.position.x += bullet.velocity.x * dt
  bullet.position.y += bullet.velocity.y * dt
}

export function updateTrackingBullet(
  bullet: BulletInstance,
  targetPosition: Position,
  turnSpeed: number = 0.05,
): void {
  const config = getBulletConfig(bullet.configId)
  if (!config) return

  const dx = targetPosition.x - bullet.position.x
  const dy = targetPosition.y - bullet.position.y
  const targetAngle = Math.atan2(dy, dx)

  // 逐渐转向目标
  let angleDiff = targetAngle - bullet.angle
  while (angleDiff > Math.PI) angleDiff -= 2 * Math.PI
  while (angleDiff < -Math.PI) angleDiff += 2 * Math.PI

  bullet.angle += angleDiff * turnSpeed

  // 更新速度方向
  bullet.velocity.x = Math.cos(bullet.angle) * config.speed
  bullet.velocity.y = Math.sin(bullet.angle) * config.speed
}

export function updateWaveBullet(bullet: BulletInstance, time: number, amplitude: number = 50): void {
  const config = getBulletConfig(bullet.configId)
  if (!config) return

  // 计算波浪偏移
  const waveOffset = Math.sin((time - bullet.createdAt) / 200) * amplitude

  // 在垂直于运动方向的方向上添加波动
  const perpX = -Math.sin(bullet.angle)
  const perpY = Math.cos(bullet.angle)

  // 实际上波浪效果应该在渲染时处理，这里我们存储原始位置
  // 这个函数主要用于计算显示位置
}

export function updateSpiralBullet(
  bullet: BulletInstance,
  time: number,
  spiralSpeed: number = 0.1,
): void {
  const elapsed = time - bullet.createdAt
  bullet.angle += spiralSpeed

  const config = getBulletConfig(bullet.configId)
  if (!config) return

  bullet.velocity.x = Math.cos(bullet.angle) * config.speed
  bullet.velocity.y = Math.sin(bullet.angle) * config.speed
}

export function isBulletExpired(bullet: BulletInstance): boolean {
  if (!bullet.lifetime) return false
  return performance.now() - bullet.createdAt > bullet.lifetime
}

export function getBulletDisplayInfo(bullet: BulletInstance): { emoji: string; color: string; size: number } {
  const config = getBulletConfig(bullet.configId)
  return {
    emoji: config?.emoji || '●',
    color: config?.color || '#ff0000',
    size: config?.size || 10,
  }
}

export function resetBulletIdCounter(): void {
  bulletIdCounter = 0
}
