// ============================================================
// 游戏主引擎 - 游戏循环、更新、渲染协调
// ============================================================

import { useGameStore } from '@/stores/gameStore'
import { InputManager } from './InputManager'
import { CollisionSystem } from './CollisionSystem'
import { BulletSystem } from '../systems/BulletSystem'
import { BossSystem } from '../systems/BossSystem'
import { PlayerSystem } from '../systems/PlayerSystem'
import { EffectSystem } from '../systems/EffectSystem'
import { CanvasRenderer } from '../renderer/CanvasRenderer'
import { GAME_CONFIG } from '@/config/game.config'

export class GameEngine {
  private canvas: HTMLCanvasElement | null = null
  private ctx: CanvasRenderingContext2D | null = null
  private animationFrameId: number | null = null
  private isRunning = false

  // 子系统
  private inputManager: InputManager
  private collisionSystem: CollisionSystem
  private bulletSystem: BulletSystem
  private bossSystem: BossSystem
  private playerSystem: PlayerSystem
  private effectSystem: EffectSystem
  private renderer: CanvasRenderer

  // 时间追踪
  private lastTime = 0
  private accumulatedTime = 0
  private readonly fixedDeltaTime = 1000 / 60 // 60 FPS 固定步长

  constructor() {
    this.inputManager = new InputManager()
    this.collisionSystem = new CollisionSystem()
    this.bulletSystem = new BulletSystem()
    this.bossSystem = new BossSystem()
    this.playerSystem = new PlayerSystem()
    this.effectSystem = new EffectSystem()
    this.renderer = new CanvasRenderer()
  }

  init(canvas: HTMLCanvasElement) {
    this.canvas = canvas
    this.ctx = canvas.getContext('2d')

    if (!this.ctx) {
      console.error('Failed to get 2D context')
      return
    }

    // 设置画布大小
    canvas.width = GAME_CONFIG.canvasWidth
    canvas.height = GAME_CONFIG.canvasHeight

    // 初始化子系统
    this.inputManager.init(canvas)
    this.renderer.init(this.ctx)
    this.bulletSystem.init()
    this.bossSystem.init()
    this.playerSystem.init()
    this.effectSystem.init()

    // 设置输入回调
    const store = useGameStore()
    this.inputManager.setPauseCallback(() => {
      if (store.isPlaying) {
        store.pauseGame()
      } else if (store.isPaused) {
        store.resumeGame()
      }
    })

    // 设置技能回调
    this.inputManager.setSkillCallback(1, () => this.useSkillSlot(0))
    this.inputManager.setSkillCallback(2, () => this.useSkillSlot(1))
    this.inputManager.setSkillCallback(3, () => this.useSkillSlot(2))
  }

  start() {
    if (this.isRunning) return

    const store = useGameStore()
    store.initializeGame()

    this.isRunning = true
    this.lastTime = performance.now()
    this.accumulatedTime = 0

    this.gameLoop(this.lastTime)
  }

  stop() {
    this.isRunning = false
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId)
      this.animationFrameId = null
    }
  }

  destroy() {
    this.stop()
    this.inputManager.destroy()
  }

  private gameLoop(currentTime: number) {
    if (!this.isRunning) return

    const store = useGameStore()
    const deltaTime = currentTime - this.lastTime
    this.lastTime = currentTime

    // 只在游戏进行中更新逻辑
    if (store.isPlaying) {
      this.accumulatedTime += deltaTime

      // 固定时间步长更新
      while (this.accumulatedTime >= this.fixedDeltaTime) {
        this.update(this.fixedDeltaTime)
        this.accumulatedTime -= this.fixedDeltaTime
      }
    }

    // 渲染（每帧都执行）
    this.render()

    // 请求下一帧
    this.animationFrameId = requestAnimationFrame((time) => this.gameLoop(time))
  }

  private update(deltaTime: number) {
    const store = useGameStore()

    // 更新存活时间和经验
    store.updateSurvivalTime(deltaTime)
    store.addExperience(GAME_CONFIG.experiencePerSecond * (deltaTime / 1000))

    // 处理玩家输入
    this.handleInput()

    // 更新玩家系统（效果、被动等）
    this.playerSystem.update(deltaTime)

    // 更新领导系统
    this.bossSystem.update(deltaTime)

    // 更新弹幕系统
    this.bulletSystem.update(deltaTime)

    // 处理碰撞
    this.handleCollisions()

    // 更新效果系统
    this.effectSystem.update(deltaTime)

    // 清理过期粒子
    store.clearExpiredParticles()

    // 清理过期效果
    store.removeExpiredEffects()
  }

  private handleInput() {
    const store = useGameStore()
    if (!store.player) return

    const inputManager = this.inputManager

    if (inputManager.isMouseControlActive()) {
      // 鼠标/触摸控制
      const mousePos = inputManager.getMousePosition()
      if (mousePos) {
        store.setPlayerPosition(mousePos)
      }
    } else {
      // 键盘控制
      const movement = inputManager.getMovementVector()
      if (movement.x !== 0 || movement.y !== 0) {
        store.movePlayer(movement.x, movement.y)
      }
    }
  }

  private handleCollisions() {
    const store = useGameStore()
    if (!store.player) return

    const collisions = this.collisionSystem.checkAllCollisions(store.player, store.bullets)

    for (const collision of collisions) {
      // 检查是否免疫此弹幕
      if (this.playerSystem.isImmuneToBullet(collision.bulletConfigId)) {
        continue
      }

      // 应用伤害
      store.damagePlayer(collision.damage, collision.effects)

      // 移除弹幕
      store.removeBullet(collision.bulletId)

      // 生成受击粒子
      this.effectSystem.createHitParticles(store.player.position)

      // 只处理第一次碰撞（因为有无敌时间）
      break
    }
  }

  private useSkillSlot(slot: number) {
    const store = useGameStore()
    if (!store.player || !store.isPlaying) return

    const skillId = store.player.learnedSkills[slot]
    if (!skillId) return

    this.playerSystem.useSkill(skillId)
  }

  private render() {
    if (!this.ctx || !this.canvas) return

    const store = useGameStore()

    // 清空画布
    this.renderer.clear()

    // 渲染背景
    this.renderer.renderBackground()

    // 渲染弹幕
    this.renderer.renderBullets(store.bullets)

    // 渲染玩家
    if (store.player) {
      this.renderer.renderPlayer(store.player)
    }

    // 渲染领导
    if (store.boss && store.currentBossConfig) {
      this.renderer.renderBoss(store.boss, store.currentBossConfig)
    }

    // 渲染粒子效果
    this.renderer.renderParticles(store.particles)

    // 渲染冲击警告
    if (store.surgeWarningActive && store.currentBossConfig) {
      this.renderer.renderSurgeWarning(store.currentBossConfig.name)
    }
  }

  // 公开方法
  getInputManager(): InputManager {
    return this.inputManager
  }

  getBulletSystem(): BulletSystem {
    return this.bulletSystem
  }

  getBossSystem(): BossSystem {
    return this.bossSystem
  }

  getPlayerSystem(): PlayerSystem {
    return this.playerSystem
  }

  getEffectSystem(): EffectSystem {
    return this.effectSystem
  }

  isGameRunning(): boolean {
    return this.isRunning
  }
}

// 单例导出
let gameEngineInstance: GameEngine | null = null

export function getGameEngine(): GameEngine {
  if (!gameEngineInstance) {
    gameEngineInstance = new GameEngine()
  }
  return gameEngineInstance
}

export function destroyGameEngine() {
  if (gameEngineInstance) {
    gameEngineInstance.destroy()
    gameEngineInstance = null
  }
}
