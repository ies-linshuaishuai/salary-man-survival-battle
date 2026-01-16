// ============================================================
// 效果系统 - 管理视觉效果、粒子、状态效果
// ============================================================

import { useGameStore } from '@/stores/gameStore'
import type { Position, ParticleInstance } from '@/types/game.types'
import {
  createHitParticles,
  createHealParticles,
  createLevelUpParticles,
  createSkillParticles,
  createSurgeParticles,
  updateParticle,
} from '../entities/Particle'

export class EffectSystem {
  private screenShakeIntensity = 0
  private screenShakeDecay = 0.9
  private screenOffset = { x: 0, y: 0 }

  init() {
    this.screenShakeIntensity = 0
    this.screenOffset = { x: 0, y: 0 }
  }

  update(deltaTime: number) {
    const store = useGameStore()

    // 更新所有粒子
    for (const particle of store.particles) {
      updateParticle(particle, deltaTime)
    }

    // 更新屏幕震动
    if (this.screenShakeIntensity > 0.1) {
      this.screenOffset = {
        x: (Math.random() - 0.5) * this.screenShakeIntensity * 2,
        y: (Math.random() - 0.5) * this.screenShakeIntensity * 2,
      }
      this.screenShakeIntensity *= this.screenShakeDecay
    } else {
      this.screenShakeIntensity = 0
      this.screenOffset = { x: 0, y: 0 }
    }
  }

  // 创建受击粒子
  createHitParticles(position: Position) {
    const store = useGameStore()
    const particles = createHitParticles(position)
    for (const particle of particles) {
      store.addParticle(particle)
    }

    // 添加轻微屏幕震动
    this.addScreenShake(5)
  }

  // 创建治疗粒子
  createHealParticles(position: Position) {
    const store = useGameStore()
    const particles = createHealParticles(position)
    for (const particle of particles) {
      store.addParticle(particle)
    }
  }

  // 创建升级粒子
  createLevelUpParticles(position: Position) {
    const store = useGameStore()
    const particles = createLevelUpParticles(position)
    for (const particle of particles) {
      store.addParticle(particle)
    }

    // 升级时的屏幕震动
    this.addScreenShake(8)
  }

  // 创建技能粒子
  createSkillParticles(position: Position, color?: string) {
    const store = useGameStore()
    const particles = createSkillParticles(position, color)
    for (const particle of particles) {
      store.addParticle(particle)
    }
  }

  // 创建冲击粒子
  createSurgeParticles(position: Position) {
    const store = useGameStore()
    const particles = createSurgeParticles(position)
    for (const particle of particles) {
      store.addParticle(particle)
    }

    // 冲击时的强烈屏幕震动
    this.addScreenShake(15)
  }

  // 添加屏幕震动
  addScreenShake(intensity: number) {
    this.screenShakeIntensity = Math.max(this.screenShakeIntensity, intensity)
  }

  // 获取屏幕偏移（用于渲染时应用震动效果）
  getScreenOffset(): Position {
    return { ...this.screenOffset }
  }

  // 创建文字飘浮效果（伤害数字等）
  createFloatingText(
    position: Position,
    text: string,
    color: string = '#ffffff',
  ): ParticleInstance {
    return {
      id: `text_${Date.now()}_${Math.random()}`,
      type: 'hit',
      position: { ...position },
      velocity: { x: 0, y: -2 },
      color,
      size: 16,
      alpha: 1,
      createdAt: performance.now(),
      lifetime: 1000,
    }
  }

  // 创建连击效果
  createComboEffect(position: Position, comboCount: number) {
    const store = useGameStore()

    // 根据连击数创建不同数量的粒子
    const particleCount = Math.min(comboCount * 2, 20)
    const particles = createSkillParticles(position, '#ffff00')

    for (let i = 0; i < Math.min(particleCount, particles.length); i++) {
      const particle = particles[i]
      if (particle) {
        store.addParticle(particle)
      }
    }
  }

  // 创建死亡效果
  createDeathEffect(position: Position) {
    const store = useGameStore()

    // 创建大量粒子
    for (let i = 0; i < 30; i++) {
      const angle = (Math.PI * 2 * i) / 30
      const speed = 3 + Math.random() * 3

      store.addParticle({
        id: `death_${Date.now()}_${i}`,
        type: 'hit',
        position: { ...position },
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        color: i % 2 === 0 ? '#ff4444' : '#ffaa00',
        size: 6 + Math.random() * 4,
        alpha: 1,
        createdAt: performance.now(),
        lifetime: 1500,
      })
    }

    // 强烈屏幕震动
    this.addScreenShake(20)
  }

  // 创建清屏效果
  createClearEffect(centerPosition: Position) {
    const store = useGameStore()

    // 创建环形扩散效果
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24
      const speed = 8

      store.addParticle({
        id: `clear_${Date.now()}_${i}`,
        type: 'skill',
        position: { ...centerPosition },
        velocity: {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        color: '#00aaff',
        size: 10,
        alpha: 1,
        createdAt: performance.now(),
        lifetime: 800,
      })
    }

    this.addScreenShake(10)
  }

  // 清除所有效果
  clearAllEffects() {
    const store = useGameStore()
    store.particles = []
    this.screenShakeIntensity = 0
    this.screenOffset = { x: 0, y: 0 }
  }
}
