// ============================================================
// Pinia 游戏状态管理
// ============================================================

import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type {
  GameState,
  PlayerState,
  BulletInstance,
  BossInstance,
  ParticleInstance,
  ActiveEffect,
  Position,
} from '@/types/game.types'
import { getPlayerConfig, getDefaultPlayerId } from '@/config/players.config'
import { getBossConfig, getRandomBossId } from '@/config/bosses.config'
import { GAME_CONFIG, getExperienceForLevel } from '@/config/game.config'

export const useGameStore = defineStore('game', () => {
  // ==================== 核心游戏状态 ====================
  const gameState = ref<GameState>('idle')
  const score = ref(0)
  const survivalTime = ref(0) // 毫秒
  const lastUpdateTime = ref(0)

  // ==================== 玩家状态 ====================
  const player = ref<PlayerState | null>(null)
  const selectedPlayerId = ref(getDefaultPlayerId())

  // ==================== 领导状态 ====================
  const currentBossId = ref('')
  const boss = ref<BossInstance | null>(null)
  const isBossSurging = ref(false)
  const surgeWarningActive = ref(false)

  // ==================== 弹幕和粒子 ====================
  const bullets = ref<BulletInstance[]>([])
  const particles = ref<ParticleInstance[]>([])

  // ==================== 计算属性 ====================
  const isPlaying = computed(() => gameState.value === 'playing')
  const isPaused = computed(() => gameState.value === 'paused')
  const isGameOver = computed(() => gameState.value === 'game_over')
  const isSkillSelect = computed(() => gameState.value === 'skill_select')

  const playerHealthPercent = computed(() => {
    if (!player.value) return 0
    return (player.value.health / player.value.maxHealth) * 100
  })

  const playerExpPercent = computed(() => {
    if (!player.value) return 0
    const currentLevelExp = getExperienceForLevel(player.value.level - 1)
    const nextLevelExp = getExperienceForLevel(player.value.level)
    const expInLevel = player.value.experience - currentLevelExp
    const expNeeded = nextLevelExp - currentLevelExp
    return (expInLevel / expNeeded) * 100
  })

  const survivalTimeFormatted = computed(() => {
    const totalSeconds = Math.floor(survivalTime.value / 1000)
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  })

  const currentBossConfig = computed(() => {
    return currentBossId.value ? getBossConfig(currentBossId.value) : null
  })

  const playerConfig = computed(() => {
    return getPlayerConfig(selectedPlayerId.value)
  })

  // ==================== 初始化方法 ====================
  function initializeGame() {
    const config = getPlayerConfig(selectedPlayerId.value)
    if (!config) return

    // 初始化玩家
    player.value = {
      configId: selectedPlayerId.value,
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

    // 初始化领导
    currentBossId.value = getRandomBossId()
    const bossConfig = getBossConfig(currentBossId.value)
    if (bossConfig) {
      boss.value = {
        configId: currentBossId.value,
        position: { x: GAME_CONFIG.canvasWidth / 2, y: 80 },
        lastFireTime: 0,
        isSurging: false,
        surgeStartTime: 0,
        lastSurgeTime: 0,
        comboTimer: 0,
      }
    }

    // 重置游戏状态
    bullets.value = []
    particles.value = []
    score.value = 0
    survivalTime.value = 0
    isBossSurging.value = false
    surgeWarningActive.value = false
    gameState.value = 'playing'
    lastUpdateTime.value = performance.now()
  }

  function resetGame() {
    gameState.value = 'idle'
    player.value = null
    boss.value = null
    bullets.value = []
    particles.value = []
    score.value = 0
    survivalTime.value = 0
    currentBossId.value = ''
  }

  // ==================== 玩家操作 ====================
  function movePlayer(dx: number, dy: number) {
    if (!player.value || gameState.value !== 'playing') return

    const newX = player.value.position.x + dx * player.value.speed
    const newY = player.value.position.y + dy * player.value.speed

    // 边界检测
    player.value.position.x = Math.max(20, Math.min(GAME_CONFIG.canvasWidth - 20, newX))
    player.value.position.y = Math.max(20, Math.min(GAME_CONFIG.canvasHeight - 20, newY))
  }

  function setPlayerPosition(pos: Position) {
    if (!player.value || gameState.value !== 'playing') return

    player.value.position.x = Math.max(20, Math.min(GAME_CONFIG.canvasWidth - 20, pos.x))
    player.value.position.y = Math.max(20, Math.min(GAME_CONFIG.canvasHeight - 20, pos.y))
  }

  function damagePlayer(damage: number, effects?: ActiveEffect[]) {
    if (!player.value) return
    if (player.value.invincibleUntil > performance.now()) return

    // 检查被动闪避
    const config = getPlayerConfig(player.value.configId)
    if (config?.passive?.type === 'dodge_chance') {
      if (Math.random() < config.passive.value) {
        return // 闪避成功
      }
    }

    // 检查减伤效果
    let finalDamage = damage
    const damageReduction = player.value.activeEffects.find((e) => e.type === 'slow')
    if (damageReduction) {
      finalDamage *= damageReduction.value || 0.5
    }

    player.value.health = Math.max(0, player.value.health - finalDamage)

    // 应用效果
    if (effects) {
      player.value.activeEffects.push(...effects)
    }

    // 设置无敌时间
    player.value.invincibleUntil = performance.now() + GAME_CONFIG.invincibilityDuration

    // 重置连击计时
    if (boss.value) {
      boss.value.comboTimer = 0
    }

    // 检查死亡
    if (player.value.health <= 0) {
      gameState.value = 'game_over'
    }
  }

  function healPlayer(amount: number) {
    if (!player.value) return
    player.value.health = Math.min(player.value.maxHealth, player.value.health + amount)
  }

  function addExperience(amount: number) {
    if (!player.value) return

    // 检查经验加成
    const config = getPlayerConfig(player.value.configId)
    let finalAmount = amount
    if (config?.passive?.type === 'exp_bonus') {
      finalAmount *= 1 + config.passive.value
    }

    player.value.experience += finalAmount

    // 检查升级
    const expNeeded = getExperienceForLevel(player.value.level)
    if (player.value.experience >= expNeeded) {
      levelUp()
    }
  }

  function levelUp() {
    if (!player.value) return

    player.value.level++
    player.value.wisdomPoints += GAME_CONFIG.wisdomPointsPerLevel

    // 增加最大血量并回满
    const config = getPlayerConfig(player.value.configId)
    if (config) {
      player.value.maxHealth += config.healthGrowth
      player.value.health = player.value.maxHealth
    }

    // 进入技能选择状态
    gameState.value = 'skill_select'
  }

  function learnSkill(skillId: string) {
    if (!player.value) return
    if (player.value.learnedSkills.includes(skillId)) return

    player.value.learnedSkills.push(skillId)
  }

  function spendWisdomPoints(amount: number): boolean {
    if (!player.value) return false
    if (player.value.wisdomPoints < amount) return false

    player.value.wisdomPoints -= amount
    return true
  }

  function useSkill(skillId: string): boolean {
    if (!player.value) return false

    const cooldown = player.value.skillCooldowns.get(skillId) || 0
    if (cooldown > performance.now()) return false

    return true
  }

  function setSkillCooldown(skillId: string, cooldown: number) {
    if (!player.value) return
    player.value.skillCooldowns.set(skillId, performance.now() + cooldown)
  }

  // ==================== 弹幕操作 ====================
  function addBullet(bullet: BulletInstance) {
    bullets.value.push(bullet)
  }

  function removeBullet(bulletId: string) {
    const index = bullets.value.findIndex((b) => b.id === bulletId)
    if (index > -1) {
      bullets.value.splice(index, 1)
    }
  }

  function clearAllBullets() {
    bullets.value = []
  }

  function slowAllBullets(factor: number, duration: number) {
    // 这个效果在 BulletSystem 中处理
  }

  // ==================== 领导操作 ====================
  function startBossSurge() {
    if (!boss.value) return
    boss.value.isSurging = true
    boss.value.surgeStartTime = performance.now()
    isBossSurging.value = true
    surgeWarningActive.value = true

    // 1秒后关闭警告
    setTimeout(() => {
      surgeWarningActive.value = false
    }, 1000)
  }

  function endBossSurge() {
    if (!boss.value) return
    boss.value.isSurging = false
    boss.value.lastSurgeTime = performance.now()
    isBossSurging.value = false
  }

  // ==================== 粒子操作 ====================
  function addParticle(particle: ParticleInstance) {
    particles.value.push(particle)
  }

  function removeParticle(particleId: string) {
    const index = particles.value.findIndex((p) => p.id === particleId)
    if (index > -1) {
      particles.value.splice(index, 1)
    }
  }

  function clearExpiredParticles() {
    const now = performance.now()
    particles.value = particles.value.filter((p) => p.createdAt + p.lifetime > now)
  }

  // ==================== 游戏流程控制 ====================
  function pauseGame() {
    if (gameState.value === 'playing') {
      gameState.value = 'paused'
    }
  }

  function resumeGame() {
    if (gameState.value === 'paused' || gameState.value === 'skill_select') {
      gameState.value = 'playing'
      lastUpdateTime.value = performance.now()
    }
  }

  function updateSurvivalTime(deltaTime: number) {
    survivalTime.value += deltaTime
    score.value = Math.floor(survivalTime.value / 100)
  }

  function selectPlayer(playerId: string) {
    selectedPlayerId.value = playerId
  }

  // ==================== 效果管理 ====================
  function addEffect(effect: ActiveEffect) {
    if (!player.value) return
    player.value.activeEffects.push(effect)
  }

  function removeExpiredEffects() {
    if (!player.value) return
    const now = performance.now()
    player.value.activeEffects = player.value.activeEffects.filter(
      (e) => e.startTime + e.duration > now,
    )
  }

  function hasEffect(type: string): boolean {
    if (!player.value) return false
    return player.value.activeEffects.some((e) => e.type === type)
  }

  return {
    // 状态
    gameState,
    score,
    survivalTime,
    lastUpdateTime,
    player,
    selectedPlayerId,
    currentBossId,
    boss,
    isBossSurging,
    surgeWarningActive,
    bullets,
    particles,

    // 计算属性
    isPlaying,
    isPaused,
    isGameOver,
    isSkillSelect,
    playerHealthPercent,
    playerExpPercent,
    survivalTimeFormatted,
    currentBossConfig,
    playerConfig,

    // 方法
    initializeGame,
    resetGame,
    movePlayer,
    setPlayerPosition,
    damagePlayer,
    healPlayer,
    addExperience,
    levelUp,
    learnSkill,
    spendWisdomPoints,
    useSkill,
    setSkillCooldown,
    addBullet,
    removeBullet,
    clearAllBullets,
    slowAllBullets,
    startBossSurge,
    endBossSurge,
    addParticle,
    removeParticle,
    clearExpiredParticles,
    pauseGame,
    resumeGame,
    updateSurvivalTime,
    selectPlayer,
    addEffect,
    removeExpiredEffects,
    hasEffect,
  }
})
