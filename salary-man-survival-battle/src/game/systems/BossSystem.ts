// ============================================================
// 领导行为系统 - 控制领导的攻击模式和冲击机制
// ============================================================

import { useGameStore } from '@/stores/gameStore'
import { getBossConfig } from '@/config/bosses.config'
import { getBulletConfig } from '@/config/bullets.config'
import {
  shouldBossSurge,
  isSurgeEnded,
  getFireRate,
  getRandomBulletId,
  updateBossPosition,
  getBossSurgeMessage,
} from '../entities/Boss'
import { createSurgeParticles } from '../entities/Particle'
import { GAME_CONFIG, getDifficultyMultiplier } from '@/config/game.config'

export class BossSystem {
  private spiralAngle = 0
  private isTaunted = false
  private tauntEndTime = 0

  init() {
    this.spiralAngle = 0
    this.isTaunted = false
    this.tauntEndTime = 0
  }

  update(deltaTime: number) {
    const store = useGameStore()
    if (!store.boss || !store.currentBossConfig) return

    const boss = store.boss
    const config = store.currentBossConfig
    const now = performance.now()

    // 检查嘲讽效果
    if (this.tauntEndTime > 0 && now > this.tauntEndTime) {
      this.isTaunted = false
      this.tauntEndTime = 0
    }

    // 更新领导位置
    updateBossPosition(boss, now)

    // 更新连击计时器（玩家无伤时间）
    if (store.player && store.player.invincibleUntil < now) {
      boss.comboTimer += deltaTime
    }

    // 检查冲击条件
    if (!boss.isSurging) {
      const playerHealthPercent = store.playerHealthPercent
      if (shouldBossSurge(boss, config, playerHealthPercent)) {
        this.startSurge()
      }
    }

    // 检查冲击是否结束
    if (boss.isSurging && isSurgeEnded(boss, config)) {
      this.endSurge()
    }

    // 发射弹幕
    const fireRate = getFireRate(boss, config)
    const difficultyMultiplier = getDifficultyMultiplier(store.survivalTime)

    if (now - boss.lastFireTime >= fireRate / difficultyMultiplier) {
      this.fireBullets()
      boss.lastFireTime = now
    }

    // 螺旋角度更新
    this.spiralAngle += 0.02
  }

  private startSurge() {
    const store = useGameStore()
    if (!store.boss) return

    store.startBossSurge()

    // 创建冲击粒子效果
    const particles = createSurgeParticles(store.boss.position)
    for (const particle of particles) {
      store.addParticle(particle)
    }
  }

  private endSurge() {
    const store = useGameStore()
    store.endBossSurge()
  }

  private fireBullets() {
    const store = useGameStore()
    if (!store.boss || !store.currentBossConfig || !store.player) return

    const boss = store.boss
    const config = store.currentBossConfig
    const playerPos = store.player.position

    // 如果被嘲讽，攻击变得混乱
    const targetPos = this.isTaunted
      ? {
          x: Math.random() * GAME_CONFIG.canvasWidth,
          y: Math.random() * GAME_CONFIG.canvasHeight,
        }
      : playerPos

    if (boss.isSurging) {
      // 冲击时的弹幕模式 - 更密集
      this.fireSurgePattern(boss.position, targetPos, config.bullets)
    } else {
      // 正常攻击模式
      this.fireNormalPattern(boss.position, targetPos, config.bullets, config.id)
    }
  }

  private fireNormalPattern(
    bossPos: { x: number; y: number },
    targetPos: { x: number; y: number },
    bulletIds: string[],
    bossId: string,
  ) {
    const store = useGameStore()
    const bulletId = getRandomBulletId({ bullets: bulletIds } as any)
    const bulletConfig = getBulletConfig(bulletId)
    if (!bulletConfig) return

    // 根据领导类型选择攻击模式
    switch (bossId) {
      case 'phone_maniac':
        // 电话狂魔：快速直线射击
        this.fireStraightBullet(bossPos, targetPos, bulletId)
        break

      case 'group_master':
        // 群聊大师：扩散射击
        this.fireSpreadBullets(bossPos, targetPos, bulletId, 3)
        break

      case 'deadline_demon':
        // 进度催命：混合模式
        if (Math.random() < 0.3) {
          this.fireSpiralBullets(bossPos, bulletId, 6)
        } else {
          this.fireStraightBullet(bossPos, targetPos, bulletId)
        }
        break

      default:
        this.fireStraightBullet(bossPos, targetPos, bulletId)
    }
  }

  private fireSurgePattern(
    bossPos: { x: number; y: number },
    targetPos: { x: number; y: number },
    bulletIds: string[],
  ) {
    const store = useGameStore()

    // 冲击时使用所有弹幕类型
    for (const bulletId of bulletIds) {
      const bulletConfig = getBulletConfig(bulletId)
      if (!bulletConfig) continue

      switch (bulletConfig.pattern) {
        case 'straight':
          this.fireStraightBullet(bossPos, targetPos, bulletId)
          break
        case 'spread':
          this.fireSpreadBullets(bossPos, targetPos, bulletId, 5)
          break
        case 'tracking':
          this.fireTrackingBullet(bossPos, targetPos, bulletId)
          break
        case 'spiral':
          this.fireSpiralBullets(bossPos, bulletId, 8)
          break
        case 'wave':
          this.fireWaveBullets(bossPos, targetPos, bulletId, 3)
          break
      }
    }
  }

  private fireStraightBullet(
    from: { x: number; y: number },
    to: { x: number; y: number },
    bulletId: string,
  ) {
    const store = useGameStore()
    const config = getBulletConfig(bulletId)
    if (!config) return

    const dx = to.x - from.x
    const dy = to.y - from.y
    const length = Math.sqrt(dx * dx + dy * dy)

    if (length === 0) return

    store.addBullet({
      id: `bullet_${Date.now()}_${Math.random()}`,
      configId: bulletId,
      position: { ...from },
      velocity: {
        x: (dx / length) * config.speed,
        y: (dy / length) * config.speed,
      },
      angle: Math.atan2(dy, dx),
      createdAt: performance.now(),
    })
  }

  private fireSpreadBullets(
    from: { x: number; y: number },
    to: { x: number; y: number },
    bulletId: string,
    count: number,
  ) {
    const store = useGameStore()
    const config = getBulletConfig(bulletId)
    if (!config) return

    const dx = to.x - from.x
    const dy = to.y - from.y
    const baseAngle = Math.atan2(dy, dx)
    const spreadAngle = Math.PI / 4 // 45度扩散

    for (let i = 0; i < count; i++) {
      const angle = baseAngle - spreadAngle / 2 + (spreadAngle * i) / (count - 1)

      store.addBullet({
        id: `bullet_${Date.now()}_${Math.random()}_${i}`,
        configId: bulletId,
        position: { ...from },
        velocity: {
          x: Math.cos(angle) * config.speed,
          y: Math.sin(angle) * config.speed,
        },
        angle,
        createdAt: performance.now(),
      })
    }
  }

  private fireTrackingBullet(
    from: { x: number; y: number },
    to: { x: number; y: number },
    bulletId: string,
  ) {
    const store = useGameStore()
    const config = getBulletConfig(bulletId)
    if (!config) return

    const dx = to.x - from.x
    const dy = to.y - from.y
    const angle = Math.atan2(dy, dx)

    store.addBullet({
      id: `bullet_${Date.now()}_${Math.random()}`,
      configId: bulletId,
      position: { ...from },
      velocity: {
        x: Math.cos(angle) * config.speed,
        y: Math.sin(angle) * config.speed,
      },
      angle,
      createdAt: performance.now(),
    })
  }

  private fireSpiralBullets(from: { x: number; y: number }, bulletId: string, count: number) {
    const store = useGameStore()
    const config = getBulletConfig(bulletId)
    if (!config) return

    for (let i = 0; i < count; i++) {
      const angle = this.spiralAngle + (Math.PI * 2 * i) / count

      store.addBullet({
        id: `bullet_${Date.now()}_${Math.random()}_${i}`,
        configId: bulletId,
        position: { ...from },
        velocity: {
          x: Math.cos(angle) * config.speed,
          y: Math.sin(angle) * config.speed,
        },
        angle,
        createdAt: performance.now(),
      })
    }
  }

  private fireWaveBullets(
    from: { x: number; y: number },
    to: { x: number; y: number },
    bulletId: string,
    count: number,
  ) {
    const store = useGameStore()
    const config = getBulletConfig(bulletId)
    if (!config) return

    const dx = to.x - from.x
    const dy = to.y - from.y
    const baseAngle = Math.atan2(dy, dx)
    const spacing = 40

    for (let i = 0; i < count; i++) {
      const offset = (i - (count - 1) / 2) * spacing
      const startX = from.x + Math.cos(baseAngle + Math.PI / 2) * offset
      const startY = from.y + Math.sin(baseAngle + Math.PI / 2) * offset

      store.addBullet({
        id: `bullet_${Date.now()}_${Math.random()}_${i}`,
        configId: bulletId,
        position: { x: startX, y: startY },
        velocity: {
          x: Math.cos(baseAngle) * config.speed,
          y: Math.sin(baseAngle) * config.speed,
        },
        angle: baseAngle,
        createdAt: performance.now(),
      })
    }
  }

  // 应用嘲讽效果
  applyTaunt(duration: number) {
    this.isTaunted = true
    this.tauntEndTime = performance.now() + duration
  }

  isBossTaunted(): boolean {
    return this.isTaunted
  }
}
