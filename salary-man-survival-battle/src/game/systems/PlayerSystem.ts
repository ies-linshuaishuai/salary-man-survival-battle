// ============================================================
// 打工人系统 - 处理玩家升级、技能、被动效果
// ============================================================

import { useGameStore } from '@/stores/gameStore'
import { getPlayerConfig } from '@/config/players.config'
import { getSkillConfig } from '@/config/skills.config'
import {
  createHealParticles,
  createLevelUpParticles,
  createSkillParticles,
} from '../entities/Particle'
import { GAME_CONFIG } from '@/config/game.config'

export class PlayerSystem {
  private immunityBullets: Set<string> = new Set()
  private immunityEndTime = 0
  private shieldActive = false
  private shieldEndTime = 0
  private damageReduction = 0
  private damageReductionEndTime = 0

  init() {
    this.immunityBullets.clear()
    this.immunityEndTime = 0
    this.shieldActive = false
    this.shieldEndTime = 0
    this.damageReduction = 0
    this.damageReductionEndTime = 0
  }

  update(deltaTime: number) {
    const store = useGameStore()
    if (!store.player) return

    const now = performance.now()
    const player = store.player
    const config = getPlayerConfig(player.configId)

    // 检查免疫效果
    if (this.immunityEndTime > 0 && now > this.immunityEndTime) {
      this.immunityBullets.clear()
      this.immunityEndTime = 0
    }

    // 检查护盾效果
    if (this.shieldEndTime > 0 && now > this.shieldEndTime) {
      this.shieldActive = false
      this.shieldEndTime = 0
    }

    // 检查减伤效果
    if (this.damageReductionEndTime > 0 && now > this.damageReductionEndTime) {
      this.damageReduction = 0
      this.damageReductionEndTime = 0
    }

    // 处理被动能力
    if (config?.passive) {
      switch (config.passive.type) {
        case 'health_regen':
          // 每秒恢复生命
          const regenPerFrame = (config.passive.value * deltaTime) / 1000
          if (player.health < player.maxHealth) {
            player.health = Math.min(player.maxHealth, player.health + regenPerFrame)
          }
          break
      }
    }

    // 处理持续伤害效果
    const dotEffect = player.activeEffects.find((e) => e.type === 'dot')
    if (dotEffect && dotEffect.value) {
      const dotDamage = (dotEffect.value * deltaTime) / 1000
      player.health = Math.max(0, player.health - dotDamage)

      if (player.health <= 0) {
        store.gameState = 'game_over'
      }
    }
  }

  useSkill(skillId: string): boolean {
    const store = useGameStore()
    if (!store.player) return false

    const skill = getSkillConfig(skillId)
    if (!skill) return false

    // 检查冷却
    const cooldown = store.player.skillCooldowns.get(skillId) || 0
    if (cooldown > performance.now()) {
      return false
    }

    // 执行技能效果
    const success = this.executeSkillEffect(skillId, skill)

    if (success) {
      // 设置冷却
      store.setSkillCooldown(skillId, skill.cooldown)

      // 创建技能粒子效果
      const particles = createSkillParticles(store.player.position)
      for (const particle of particles) {
        store.addParticle(particle)
      }
    }

    return success
  }

  private executeSkillEffect(
    skillId: string,
    skill: ReturnType<typeof getSkillConfig>,
  ): boolean {
    if (!skill) return false

    const store = useGameStore()
    if (!store.player) return false

    switch (skill.type) {
      case 'heal':
        // 回血
        store.healPlayer(skill.effect.value || 0)
        // 创建治疗粒子
        const healParticles = createHealParticles(store.player.position)
        for (const particle of healParticles) {
          store.addParticle(particle)
        }
        return true

      case 'shield':
        // 护盾（无敌）
        this.shieldActive = true
        this.shieldEndTime = performance.now() + (skill.effect.duration || 2000)
        store.player.invincibleUntil = this.shieldEndTime
        return true

      case 'immunity':
        // 免疫特定弹幕
        if (skill.effect.targetBullets) {
          for (const bulletId of skill.effect.targetBullets) {
            this.immunityBullets.add(bulletId)
          }
        } else {
          // 全免疫
          store.player.invincibleUntil = performance.now() + (skill.effect.duration || 3000)
        }
        this.immunityEndTime = performance.now() + (skill.effect.duration || 3000)
        return true

      case 'clear':
        // 清屏
        store.clearAllBullets()
        return true

      case 'reduce_damage':
        // 减伤
        this.damageReduction = skill.effect.value || 0.5
        this.damageReductionEndTime = performance.now() + (skill.effect.duration || 5000)
        return true

      case 'slow_bullets':
        // 减速弹幕 - 需要通过 BulletSystem 处理
        // 这里设置标记，在 GameEngine 中处理
        return true

      case 'taunt':
        // 嘲讽 - 需要通过 BossSystem 处理
        return true

      case 'dash':
        // 冲刺
        this.executeDash(skill.effect.value || 200)
        return true

      default:
        return false
    }
  }

  private executeDash(distance: number) {
    const store = useGameStore()
    if (!store.player) return

    // 获取当前输入方向或面向方向
    // 简单实现：向鼠标方向或最后移动方向冲刺
    // 这里默认向下冲刺（可以根据输入改进）

    const player = store.player

    // 暂时向下冲刺
    let dashX = 0
    let dashY = distance

    // 计算新位置
    const newX = player.position.x + dashX
    const newY = player.position.y + dashY

    // 限制在边界内
    player.position.x = Math.max(20, Math.min(GAME_CONFIG.canvasWidth - 20, newX))
    player.position.y = Math.max(20, Math.min(GAME_CONFIG.canvasHeight - 20, newY))

    // 冲刺期间无敌
    player.invincibleUntil = performance.now() + 200
  }

  isImmuneToBullet(bulletId: string): boolean {
    // 检查护盾
    if (this.shieldActive) return true

    // 检查特定弹幕免疫
    return this.immunityBullets.has(bulletId)
  }

  getDamageReduction(): number {
    return this.damageReduction
  }

  isShieldActive(): boolean {
    return this.shieldActive
  }

  getShieldRemainingTime(): number {
    if (!this.shieldActive) return 0
    return Math.max(0, this.shieldEndTime - performance.now())
  }
}
