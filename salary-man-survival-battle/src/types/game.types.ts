// ============================================================
// 打工人生存战 - 类型定义文件
// ============================================================

// ==================== 基础类型 ====================
export interface Position {
  x: number
  y: number
}

export interface Velocity {
  x: number
  y: number
}

export interface Size {
  width: number
  height: number
}

// ==================== 弹幕效果类型 ====================
export type BulletEffectType = 'stun' | 'heal' | 'slow' | 'dot' | 'knockback'

export interface BulletEffect {
  type: BulletEffectType
  duration?: number // 持续时间(毫秒)
  value?: number // 效果值
}

// ==================== 弹幕类型 ====================
export type BulletPattern = 'straight' | 'tracking' | 'spread' | 'spiral' | 'wave'

export interface BulletConfig {
  id: string
  name: string // 技能名称
  emoji: string // 显示的emoji/图标
  size: number
  speed: number
  damage: number
  color: string
  pattern: BulletPattern
  effects?: BulletEffect[]
}

export interface BulletInstance {
  id: string
  configId: string
  position: Position
  velocity: Velocity
  angle: number
  createdAt: number
  lifetime?: number // 可选生命周期
}

// ==================== 领导冲击条件 ====================
export type SurgeConditionType = 'time' | 'health' | 'random' | 'combo'

export interface SurgeCondition {
  type: SurgeConditionType
  threshold?: number // 时间秒数/血量百分比/连击秒数
  probability?: number // 随机概率 (0-1)
  cooldown: number // 冷却时间(毫秒)
}

// ==================== 领导特性 ====================
export type BossTraitType =
  | 'aggressive' // 攻击频率高
  | 'patient' // 攻击频率低但威力大
  | 'chaotic' // 随机攻击模式
  | 'methodical' // 有规律的攻击模式

export interface BossTrait {
  type: BossTraitType
  value?: number
}

// ==================== 领导配置 ====================
export interface BossConfig {
  id: string
  name: string // 领导名称
  avatar?: string // 头像图片
  surgeImage?: string // 冲击插画(预留)
  surgeCondition: SurgeCondition
  bullets: string[] // 可使用的弹幕ID列表
  traits: BossTrait[]
  fireRate: number // 基础发射频率(毫秒)
  surgeFireRate: number // 冲击时发射频率
  surgeDuration: number // 冲击持续时间(毫秒)
}

export interface BossInstance {
  configId: string
  position: Position
  lastFireTime: number
  isSurging: boolean
  surgeStartTime: number
  lastSurgeTime: number
  comboTimer: number // 玩家无伤时间计数
}

// ==================== 被动能力 ====================
export type PassiveAbilityType =
  | 'dodge_chance' // 闪避几率
  | 'damage_reduction' // 减伤
  | 'health_regen' // 生命恢复
  | 'exp_bonus' // 经验加成

export interface PassiveAbility {
  type: PassiveAbilityType
  value: number
  description: string
}

// ==================== 打工人配置 ====================
export interface PlayerConfig {
  id: string
  name: string // 角色名称
  emoji: string // 显示emoji
  avatar?: string // 头像
  baseHealth: number // 基础血量
  baseSpeed: number // 基础移动速度
  healthGrowth: number // 每级血量成长
  passive?: PassiveAbility // 被动能力
  startingSkills?: string[] // 初始技能
}

export interface PlayerState {
  configId: string
  position: Position
  health: number
  maxHealth: number
  speed: number
  level: number
  experience: number
  wisdomPoints: number // 悟性点
  activeEffects: ActiveEffect[]
  learnedSkills: string[]
  skillCooldowns: Map<string, number>
  invincibleUntil: number // 无敌时间
}

// ==================== 主动效果 ====================
export interface ActiveEffect {
  type: BulletEffectType
  startTime: number
  duration: number
  value?: number
}

// ==================== 技能类型 ====================
export type SkillType =
  | 'immunity' // 免疫特定弹幕
  | 'clear' // 清屏
  | 'reduce_damage' // 减伤
  | 'slow_bullets' // 减速弹幕
  | 'taunt' // 嘲讽领导
  | 'heal' // 回血
  | 'shield' // 护盾
  | 'dash' // 冲刺

export interface SkillEffect {
  targetBullets?: string[] // 针对特定弹幕ID
  duration?: number // 持续时间(毫秒)
  value?: number // 效果值
  radius?: number // 影响范围
}

export interface SkillConfig {
  id: string
  name: string // 技能名称
  description: string // 描述
  icon: string // 图标emoji
  image?: string // 技能插画(预留)
  cost: number // 学习所需悟性点
  cooldown: number // CD时间(毫秒)
  type: SkillType
  effect: SkillEffect
}

// ==================== 粒子效果 ====================
export type ParticleType = 'hit' | 'heal' | 'levelup' | 'skill' | 'surge'

export interface ParticleInstance {
  id: string
  type: ParticleType
  position: Position
  velocity: Velocity
  color: string
  size: number
  alpha: number
  createdAt: number
  lifetime: number
}

// ==================== 游戏状态 ====================
export type GameState = 'idle' | 'playing' | 'paused' | 'skill_select' | 'game_over'

export interface GameConfig {
  canvasWidth: number
  canvasHeight: number
  playerStartPosition: Position
  experiencePerSecond: number // 每秒获得的经验
  experiencePerDodge: number // 每次躲避获得的经验
  experienceToLevel: number[] // 每级所需经验
  wisdomPointsPerLevel: number // 每级获得的悟性点
  invincibilityDuration: number // 受伤后无敌时间(毫秒)
  difficultyScale: number // 难度增长系数
}

// ==================== 游戏存档状态 ====================
export interface GameSnapshot {
  state: GameState
  player: PlayerState | null
  bullets: BulletInstance[]
  boss: BossInstance | null
  particles: ParticleInstance[]
  score: number
  survivalTime: number
  currentBossId: string
}

// ==================== 输入状态 ====================
export interface InputState {
  up: boolean
  down: boolean
  left: boolean
  right: boolean
  skill1: boolean
  skill2: boolean
  skill3: boolean
  pause: boolean
  mousePosition: Position | null
  isMouseControl: boolean
}

// ==================== 碰撞结果 ====================
export interface CollisionResult {
  playerId: string
  bulletId: string
  bulletConfigId: string
  damage: number
  effects: ActiveEffect[]
}

// ==================== 事件类型 ====================
export type GameEventType =
  | 'player_hit'
  | 'player_levelup'
  | 'boss_surge'
  | 'skill_used'
  | 'player_death'
  | 'effect_applied'
  | 'effect_expired'

export interface GameEvent {
  type: GameEventType
  timestamp: number
  data?: Record<string, unknown>
}
