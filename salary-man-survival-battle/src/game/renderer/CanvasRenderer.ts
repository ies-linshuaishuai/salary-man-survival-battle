// ============================================================
// Canvas 渲染器 - 游戏画面渲染
// ============================================================

import type {
  PlayerState,
  BulletInstance,
  BossInstance,
  BossConfig,
  ParticleInstance,
} from '@/types/game.types'
import { getBulletConfig } from '@/config/bullets.config'
import { getPlayerConfig } from '@/config/players.config'
import { GAME_CONFIG, COLORS } from '@/config/game.config'
import { getBossEmoji } from '../entities/Boss'

export class CanvasRenderer {
  private ctx: CanvasRenderingContext2D | null = null
  private screenOffset = { x: 0, y: 0 }

  init(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx
  }

  setScreenOffset(offset: { x: number; y: number }) {
    this.screenOffset = offset
  }

  clear() {
    if (!this.ctx) return

    this.ctx.fillStyle = COLORS.background
    this.ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight)
  }

  renderBackground() {
    if (!this.ctx) return

    const ctx = this.ctx

    // 绘制网格背景
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)'
    ctx.lineWidth = 1

    const gridSize = 50
    for (let x = 0; x <= GAME_CONFIG.canvasWidth; x += gridSize) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, GAME_CONFIG.canvasHeight)
      ctx.stroke()
    }
    for (let y = 0; y <= GAME_CONFIG.canvasHeight; y += gridSize) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(GAME_CONFIG.canvasWidth, y)
      ctx.stroke()
    }

    // 绘制边框
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)'
    ctx.lineWidth = 2
    ctx.strokeRect(10, 10, GAME_CONFIG.canvasWidth - 20, GAME_CONFIG.canvasHeight - 20)
  }

  renderPlayer(player: PlayerState) {
    if (!this.ctx) return

    const ctx = this.ctx
    const config = getPlayerConfig(player.configId)
    const isInvincible = player.invincibleUntil > performance.now()

    // 应用屏幕偏移
    const x = player.position.x + this.screenOffset.x
    const y = player.position.y + this.screenOffset.y

    ctx.save()

    // 无敌时闪烁效果
    if (isInvincible) {
      ctx.globalAlpha = 0.5 + Math.sin(performance.now() / 50) * 0.3
    }

    // 绘制玩家光环
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, 25)
    gradient.addColorStop(0, 'rgba(0, 255, 136, 0.3)')
    gradient.addColorStop(1, 'rgba(0, 255, 136, 0)')
    ctx.fillStyle = gradient
    ctx.beginPath()
    ctx.arc(x, y, 25, 0, Math.PI * 2)
    ctx.fill()

    // 绘制玩家（使用 emoji）
    ctx.font = '24px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(config?.emoji || '🧑‍💼', x, y)

    // 绘制状态效果指示器
    this.renderPlayerEffects(player, x, y)

    ctx.restore()
  }

  private renderPlayerEffects(player: PlayerState, x: number, y: number) {
    if (!this.ctx) return
    const ctx = this.ctx

    let effectIndex = 0
    for (const effect of player.activeEffects) {
      const offsetY = -35 - effectIndex * 15
      let effectEmoji = ''
      let effectColor = '#ffffff'

      switch (effect.type) {
        case 'stun':
          effectEmoji = '💫'
          effectColor = '#ffff00'
          break
        case 'slow':
          effectEmoji = '🐌'
          effectColor = '#8888ff'
          break
        case 'dot':
          effectEmoji = '🔥'
          effectColor = '#ff4400'
          break
      }

      if (effectEmoji) {
        ctx.font = '14px Arial'
        ctx.fillText(effectEmoji, x, y + offsetY)
        effectIndex++
      }
    }
  }

  renderBullets(bullets: BulletInstance[]) {
    if (!this.ctx) return

    const ctx = this.ctx

    for (const bullet of bullets) {
      const config = getBulletConfig(bullet.configId)
      if (!config) continue

      const x = bullet.position.x + this.screenOffset.x
      const y = bullet.position.y + this.screenOffset.y

      ctx.save()

      // 绘制弹幕光晕
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, config.size)
      gradient.addColorStop(0, config.color)
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(x, y, config.size, 0, Math.PI * 2)
      ctx.fill()

      // 绘制弹幕核心
      ctx.fillStyle = config.color
      ctx.beginPath()
      ctx.arc(x, y, config.size / 2, 0, Math.PI * 2)
      ctx.fill()

      // 绘制 emoji
      ctx.font = `${config.size}px Arial`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(config.emoji, x, y)

      ctx.restore()
    }
  }

  renderBoss(boss: BossInstance, config: BossConfig) {
    if (!this.ctx) return

    const ctx = this.ctx
    const x = boss.position.x + this.screenOffset.x
    const y = boss.position.y + this.screenOffset.y

    ctx.save()

    // 冲击时的特效
    if (boss.isSurging) {
      // 绘制红色光环
      const surgeGradient = ctx.createRadialGradient(x, y, 0, x, y, 80)
      surgeGradient.addColorStop(0, 'rgba(255, 0, 0, 0.4)')
      surgeGradient.addColorStop(0.5, 'rgba(255, 0, 0, 0.2)')
      surgeGradient.addColorStop(1, 'transparent')
      ctx.fillStyle = surgeGradient
      ctx.beginPath()
      ctx.arc(x, y, 80, 0, Math.PI * 2)
      ctx.fill()
    }

    // 绘制领导平台
    ctx.fillStyle = 'rgba(50, 50, 80, 0.8)'
    ctx.beginPath()
    ctx.ellipse(x, y + 20, 50, 15, 0, 0, Math.PI * 2)
    ctx.fill()

    // 绘制领导
    ctx.font = '40px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(getBossEmoji(boss.configId), x, y)

    // 绘制领导名称
    ctx.font = 'bold 14px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(config.name, x, y - 35)

    ctx.restore()
  }

  renderParticles(particles: ParticleInstance[]) {
    if (!this.ctx) return

    const ctx = this.ctx

    for (const particle of particles) {
      const x = particle.position.x + this.screenOffset.x
      const y = particle.position.y + this.screenOffset.y

      ctx.save()
      ctx.globalAlpha = particle.alpha

      // 绘制粒子
      ctx.fillStyle = particle.color
      ctx.beginPath()
      ctx.arc(x, y, particle.size, 0, Math.PI * 2)
      ctx.fill()

      // 添加发光效果
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, particle.size * 2)
      gradient.addColorStop(0, particle.color)
      gradient.addColorStop(1, 'transparent')
      ctx.fillStyle = gradient
      ctx.beginPath()
      ctx.arc(x, y, particle.size * 2, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }
  }

  renderSurgeWarning(bossName: string) {
    if (!this.ctx) return

    const ctx = this.ctx
    const now = performance.now()

    ctx.save()

    // 闪烁的红色背景
    const alpha = 0.2 + Math.sin(now / 100) * 0.15
    ctx.fillStyle = `rgba(255, 0, 0, ${alpha})`
    ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight)

    // 警告文字
    ctx.font = 'bold 36px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'

    // 文字阴影
    ctx.fillStyle = '#000000'
    ctx.fillText(
      `⚠ ${bossName} 发怒了！ ⚠`,
      GAME_CONFIG.canvasWidth / 2 + 2,
      GAME_CONFIG.canvasHeight / 2 + 2,
    )

    // 主文字
    ctx.fillStyle = '#ff4444'
    ctx.fillText(
      `⚠ ${bossName} 发怒了！ ⚠`,
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2,
    )

    ctx.restore()
  }

  renderPauseOverlay() {
    if (!this.ctx) return

    const ctx = this.ctx

    ctx.save()

    // 半透明覆盖
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)'
    ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight)

    // 暂停文字
    ctx.font = 'bold 48px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.fillText('暂停', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 - 30)

    ctx.font = '20px Arial'
    ctx.fillStyle = '#aaaaaa'
    ctx.fillText(
      '按 ESC 或 P 继续',
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 + 30,
    )

    ctx.restore()
  }

  renderGameOver(score: number, survivalTime: string) {
    if (!this.ctx) return

    const ctx = this.ctx

    ctx.save()

    // 黑色覆盖
    ctx.fillStyle = 'rgba(0, 0, 0, 0.85)'
    ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight)

    // 游戏结束文字
    ctx.font = 'bold 48px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ff4444'
    ctx.fillText('下班失败', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 - 80)

    // 统计信息
    ctx.font = '24px Arial'
    ctx.fillStyle = '#ffffff'
    ctx.fillText(
      `存活时间: ${survivalTime}`,
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 - 10,
    )
    ctx.fillText(
      `最终得分: ${score}`,
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 + 30,
    )

    // 提示
    ctx.font = '18px Arial'
    ctx.fillStyle = '#aaaaaa'
    ctx.fillText(
      '点击或按任意键重新开始',
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 + 100,
    )

    ctx.restore()
  }

  renderStartScreen() {
    if (!this.ctx) return

    const ctx = this.ctx

    ctx.save()

    // 背景
    ctx.fillStyle = COLORS.background
    ctx.fillRect(0, 0, GAME_CONFIG.canvasWidth, GAME_CONFIG.canvasHeight)

    // 标题
    ctx.font = 'bold 42px Arial'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#00ff88'
    ctx.fillText('打工人生存战', GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 - 100)

    // 副标题
    ctx.font = '20px Arial'
    ctx.fillStyle = '#888888'
    ctx.fillText(
      '躲避领导的各种攻击，活到下班！',
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 - 50,
    )

    // 操作说明
    ctx.font = '16px Arial'
    ctx.fillStyle = '#aaaaaa'
    const instructions = [
      '🎮 WASD 或 方向键移动',
      '🖱 鼠标/触摸控制位置',
      '⌨ 1/2/3 或 Q/E/R 使用技能',
      '⏸ ESC 暂停游戏',
    ]
    instructions.forEach((text, i) => {
      ctx.fillText(text, GAME_CONFIG.canvasWidth / 2, GAME_CONFIG.canvasHeight / 2 + 20 + i * 30)
    })

    // 开始提示
    ctx.font = '24px Arial'
    ctx.fillStyle = '#00ff88'
    const pulse = 0.7 + Math.sin(performance.now() / 300) * 0.3
    ctx.globalAlpha = pulse
    ctx.fillText(
      '点击开始游戏',
      GAME_CONFIG.canvasWidth / 2,
      GAME_CONFIG.canvasHeight / 2 + 180,
    )

    ctx.restore()
  }

  getContext(): CanvasRenderingContext2D | null {
    return this.ctx
  }
}
