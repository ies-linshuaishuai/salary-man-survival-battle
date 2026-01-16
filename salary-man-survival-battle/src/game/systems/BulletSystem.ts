// ============================================================
// 弹幕管理系统 - 弹幕生成、更新、移除
// ============================================================

import { useGameStore } from '@/stores/gameStore'
import type { BulletInstance, Position } from '@/types/game.types'
import { getBulletConfig } from '@/config/bullets.config'
import {
  createBullet,
  createBulletWithTarget,
  createBulletWithAngle,
  updateBulletPosition,
  updateTrackingBullet,
} from '../entities/Bullet'
import { GAME_CONFIG } from '@/config/game.config'

export class BulletSystem {
  private slowFactor = 1
  private slowEndTime = 0

  init() {
    this.slowFactor = 1
    this.slowEndTime = 0
  }

  update(deltaTime: number) {
    const store = useGameStore()
    const now = performance.now()

    // 检查减速效果是否结束
    if (this.slowEndTime > 0 && now > this.slowEndTime) {
      this.slowFactor = 1
      this.slowEndTime = 0
    }

    // 更新所有弹幕
    const bulletsToRemove: string[] = []

    for (const bullet of store.bullets) {
      const config = getBulletConfig(bullet.configId)
      if (!config) continue

      // 根据弹幕模式更新
      switch (config.pattern) {
        case 'tracking':
          if (store.player) {
            updateTrackingBullet(bullet, store.player.position, 0.03)
          }
          break
        case 'spiral':
          bullet.angle += 0.05
          const speed = config.speed * this.slowFactor
          bullet.velocity.x = Math.cos(bullet.angle) * speed
          bullet.velocity.y = Math.sin(bullet.angle) * speed
          break
        case 'wave':
          // 波浪效果在基础移动上叠加正弦波动
          const elapsed = now - bullet.createdAt
          const waveOffset = Math.sin(elapsed / 150) * 2
          bullet.velocity.x += waveOffset * 0.1
          break
      }

      // 应用减速
      const effectiveVelocity = {
        x: bullet.velocity.x * this.slowFactor,
        y: bullet.velocity.y * this.slowFactor,
      }

      // 更新位置
      const dt = deltaTime / 16.67
      bullet.position.x += effectiveVelocity.x * dt
      bullet.position.y += effectiveVelocity.y * dt

      // 检查是否出界
      if (this.isBulletOutOfBounds(bullet)) {
        bulletsToRemove.push(bullet.id)
      }
    }

    // 移除出界弹幕
    for (const id of bulletsToRemove) {
      store.removeBullet(id)
    }
  }

  // 发射直线弹幕
  fireStraight(configId: string, from: Position, to: Position, speedMultiplier: number = 1) {
    const store = useGameStore()
    const bullet = createBulletWithTarget(configId, from, to, speedMultiplier * this.slowFactor)
    if (bullet) {
      store.addBullet(bullet)
    }
  }

  // 发射追踪弹幕
  fireTracking(configId: string, from: Position, initialAngle: number) {
    const store = useGameStore()
    const bullet = createBulletWithAngle(configId, from, initialAngle, this.slowFactor)
    if (bullet) {
      store.addBullet(bullet)
    }
  }

  // 发射扩散弹幕
  fireSpread(
    configId: string,
    from: Position,
    centerAngle: number,
    spreadAngle: number,
    count: number,
  ) {
    const store = useGameStore()
    const startAngle = centerAngle - spreadAngle / 2
    const angleStep = count > 1 ? spreadAngle / (count - 1) : 0

    for (let i = 0; i < count; i++) {
      const angle = startAngle + angleStep * i
      const bullet = createBulletWithAngle(configId, from, angle, this.slowFactor)
      if (bullet) {
        store.addBullet(bullet)
      }
    }
  }

  // 发射螺旋弹幕
  fireSpiral(configId: string, from: Position, startAngle: number, count: number) {
    const store = useGameStore()
    const angleStep = (Math.PI * 2) / count

    for (let i = 0; i < count; i++) {
      const angle = startAngle + angleStep * i
      const bullet = createBulletWithAngle(configId, from, angle, this.slowFactor)
      if (bullet) {
        store.addBullet(bullet)
      }
    }
  }

  // 发射波浪弹幕
  fireWave(configId: string, from: Position, direction: number, count: number, spacing: number) {
    const store = useGameStore()

    for (let i = 0; i < count; i++) {
      const offsetX = (i - (count - 1) / 2) * spacing
      const startPos = {
        x: from.x + offsetX * Math.cos(direction + Math.PI / 2),
        y: from.y + offsetX * Math.sin(direction + Math.PI / 2),
      }
      const bullet = createBulletWithAngle(configId, startPos, direction, this.slowFactor)
      if (bullet) {
        store.addBullet(bullet)
      }
    }
  }

  // 发射圆形弹幕
  fireCircle(configId: string, from: Position, count: number, startAngle: number = 0) {
    const store = useGameStore()
    const angleStep = (Math.PI * 2) / count

    for (let i = 0; i < count; i++) {
      const angle = startAngle + angleStep * i
      const bullet = createBulletWithAngle(configId, from, angle, this.slowFactor)
      if (bullet) {
        store.addBullet(bullet)
      }
    }
  }

  // 应用减速效果
  applySlowEffect(factor: number, duration: number) {
    this.slowFactor = factor
    this.slowEndTime = performance.now() + duration
  }

  // 清除所有弹幕
  clearAll() {
    const store = useGameStore()
    store.clearAllBullets()
  }

  // 清除范围内的弹幕
  clearInRadius(center: Position, radius: number) {
    const store = useGameStore()
    const bulletsToRemove: string[] = []

    for (const bullet of store.bullets) {
      const dx = bullet.position.x - center.x
      const dy = bullet.position.y - center.y
      const distance = Math.sqrt(dx * dx + dy * dy)

      if (distance <= radius) {
        bulletsToRemove.push(bullet.id)
      }
    }

    for (const id of bulletsToRemove) {
      store.removeBullet(id)
    }
  }

  private isBulletOutOfBounds(bullet: BulletInstance): boolean {
    const margin = 100
    return (
      bullet.position.x < -margin ||
      bullet.position.x > GAME_CONFIG.canvasWidth + margin ||
      bullet.position.y < -margin ||
      bullet.position.y > GAME_CONFIG.canvasHeight + margin
    )
  }

  getSlowFactor(): number {
    return this.slowFactor
  }
}
