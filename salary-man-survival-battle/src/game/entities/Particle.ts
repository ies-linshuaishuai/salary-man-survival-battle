// ============================================================
// 粒子效果实体 - 粒子创建和管理
// ============================================================

import type { ParticleInstance, ParticleType, Position } from '@/types/game.types'
import { PARTICLE_CONFIG } from '@/config/game.config'

let particleIdCounter = 0

export function createParticle(
  type: ParticleType,
  position: Position,
  velocity: Position,
  color: string,
  size: number,
  lifetime: number,
): ParticleInstance {
  return {
    id: `particle_${++particleIdCounter}`,
    type,
    position: { ...position },
    velocity: { ...velocity },
    color,
    size,
    alpha: 1,
    createdAt: performance.now(),
    lifetime,
  }
}

export function createParticles(
  type: ParticleType,
  position: Position,
  count?: number,
): ParticleInstance[] {
  const config = PARTICLE_CONFIG[type]
  const particles: ParticleInstance[] = []
  const particleCount = count ?? config.count

  for (let i = 0; i < particleCount; i++) {
    const angle = (Math.PI * 2 * i) / particleCount + Math.random() * 0.5
    const speed = config.speed * (0.5 + Math.random() * 0.5)

    particles.push(
      createParticle(
        type,
        position,
        {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        config.color,
        config.size * (0.5 + Math.random() * 0.5),
        config.lifetime,
      ),
    )
  }

  return particles
}

export function createHitParticles(position: Position): ParticleInstance[] {
  return createParticles('hit', position)
}

export function createHealParticles(position: Position): ParticleInstance[] {
  const config = PARTICLE_CONFIG.heal
  const particles: ParticleInstance[] = []

  for (let i = 0; i < config.count; i++) {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI / 2
    const speed = config.speed * (0.5 + Math.random() * 0.5)

    particles.push(
      createParticle(
        'heal',
        {
          x: position.x + (Math.random() - 0.5) * 30,
          y: position.y + (Math.random() - 0.5) * 30,
        },
        {
          x: Math.cos(angle) * speed * 0.3,
          y: -Math.abs(Math.sin(angle) * speed), // 向上飘
        },
        config.color,
        config.size * (0.5 + Math.random() * 0.5),
        config.lifetime,
      ),
    )
  }

  return particles
}

export function createLevelUpParticles(position: Position): ParticleInstance[] {
  const config = PARTICLE_CONFIG.levelup
  const particles: ParticleInstance[] = []

  // 创建向外扩散的粒子
  for (let i = 0; i < config.count; i++) {
    const angle = (Math.PI * 2 * i) / config.count
    const speed = config.speed * (0.8 + Math.random() * 0.4)

    particles.push(
      createParticle(
        'levelup',
        position,
        {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        config.color,
        config.size,
        config.lifetime,
      ),
    )
  }

  // 创建向上飘的星星
  for (let i = 0; i < 5; i++) {
    particles.push(
      createParticle(
        'levelup',
        {
          x: position.x + (Math.random() - 0.5) * 40,
          y: position.y,
        },
        {
          x: (Math.random() - 0.5) * 2,
          y: -2 - Math.random() * 2,
        },
        '#ffff00',
        8,
        1200,
      ),
    )
  }

  return particles
}

export function createSkillParticles(position: Position, color?: string): ParticleInstance[] {
  const config = PARTICLE_CONFIG.skill
  const particles: ParticleInstance[] = []
  const particleColor = color || config.color

  // 创建环形粒子
  for (let i = 0; i < config.count; i++) {
    const angle = (Math.PI * 2 * i) / config.count
    const radius = 30

    particles.push(
      createParticle(
        'skill',
        {
          x: position.x + Math.cos(angle) * radius,
          y: position.y + Math.sin(angle) * radius,
        },
        {
          x: Math.cos(angle) * config.speed,
          y: Math.sin(angle) * config.speed,
        },
        particleColor,
        config.size,
        config.lifetime,
      ),
    )
  }

  return particles
}

export function createSurgeParticles(position: Position): ParticleInstance[] {
  const config = PARTICLE_CONFIG.surge
  const particles: ParticleInstance[] = []

  for (let i = 0; i < config.count; i++) {
    const angle = Math.random() * Math.PI * 2
    const speed = config.speed * (0.5 + Math.random())

    particles.push(
      createParticle(
        'surge',
        {
          x: position.x + (Math.random() - 0.5) * 100,
          y: position.y + (Math.random() - 0.5) * 50,
        },
        {
          x: Math.cos(angle) * speed,
          y: Math.sin(angle) * speed,
        },
        config.color,
        config.size * (0.5 + Math.random() * 0.5),
        config.lifetime,
      ),
    )
  }

  return particles
}

export function updateParticle(particle: ParticleInstance, deltaTime: number): void {
  const dt = deltaTime / 16.67

  // 更新位置
  particle.position.x += particle.velocity.x * dt
  particle.position.y += particle.velocity.y * dt

  // 计算透明度衰减
  const elapsed = performance.now() - particle.createdAt
  const progress = elapsed / particle.lifetime
  particle.alpha = Math.max(0, 1 - progress)

  // 根据类型添加特殊效果
  switch (particle.type) {
    case 'heal':
      // 向上飘时减速
      particle.velocity.y *= 0.98
      break
    case 'levelup':
      // 轻微摇摆
      particle.velocity.x *= 0.99
      break
    case 'surge':
      // 快速衰减
      particle.velocity.x *= 0.95
      particle.velocity.y *= 0.95
      break
  }
}

export function isParticleExpired(particle: ParticleInstance): boolean {
  return performance.now() - particle.createdAt >= particle.lifetime
}

export function resetParticleIdCounter(): void {
  particleIdCounter = 0
}
