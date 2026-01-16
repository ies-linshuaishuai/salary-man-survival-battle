// ============================================================
// 游戏全局配置
// ============================================================

import type { GameConfig, Position } from '@/types/game.types'

export const GAME_CONFIG: GameConfig = {
  canvasWidth: 800,
  canvasHeight: 600,
  playerStartPosition: { x: 400, y: 500 } as Position,
  experiencePerSecond: 10,
  experiencePerDodge: 5,
  experienceToLevel: [
    0, // Level 0 -> 1
    100, // Level 1 -> 2
    250, // Level 2 -> 3
    450, // Level 3 -> 4
    700, // Level 4 -> 5
    1000, // Level 5 -> 6
    1400, // Level 6 -> 7
    1900, // Level 7 -> 8
    2500, // Level 8 -> 9
    3200, // Level 9 -> 10
  ],
  wisdomPointsPerLevel: 1,
  invincibilityDuration: 1000, // 1秒无敌时间
  difficultyScale: 0.05, // 每分钟难度增加5%
}

// 游戏画布边界
export const GAME_BOUNDS = {
  minX: 0,
  maxX: GAME_CONFIG.canvasWidth,
  minY: 0,
  maxY: GAME_CONFIG.canvasHeight,
  padding: 20, // 玩家距离边界的最小距离
}

// 领导位置配置
export const BOSS_POSITION = {
  x: GAME_CONFIG.canvasWidth / 2,
  y: 80,
}

// 颜色主题
export const COLORS = {
  background: '#1a1a2e',
  player: '#00ff88',
  playerHit: '#ff4444',
  healthBar: '#00ff88',
  healthBarBg: '#333333',
  experienceBar: '#ffdd00',
  experienceBarBg: '#333333',
  surgeWarning: '#ff0000',
  text: '#ffffff',
  textSecondary: '#aaaaaa',
  hudBackground: 'rgba(0, 0, 0, 0.7)',
}

// 音效配置(预留)
export const SOUND_CONFIG = {
  enabled: true,
  volume: 0.5,
  effects: {
    hit: 'hit.wav',
    levelup: 'levelup.wav',
    skill: 'skill.wav',
    surge: 'surge.wav',
    gameOver: 'gameover.wav',
  },
}

// 难度配置
export const DIFFICULTY_CONFIG = {
  easy: {
    bulletSpeedMultiplier: 0.7,
    bulletDamageMultiplier: 0.7,
    fireRateMultiplier: 1.3,
    healthMultiplier: 1.3,
  },
  normal: {
    bulletSpeedMultiplier: 1.0,
    bulletDamageMultiplier: 1.0,
    fireRateMultiplier: 1.0,
    healthMultiplier: 1.0,
  },
  hard: {
    bulletSpeedMultiplier: 1.3,
    bulletDamageMultiplier: 1.3,
    fireRateMultiplier: 0.7,
    healthMultiplier: 0.8,
  },
}

// 按键配置
export const KEY_BINDINGS = {
  up: ['ArrowUp', 'KeyW'],
  down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'],
  right: ['ArrowRight', 'KeyD'],
  skill1: ['Digit1', 'KeyQ'],
  skill2: ['Digit2', 'KeyE'],
  skill3: ['Digit3', 'KeyR'],
  pause: ['Escape', 'KeyP'],
}

// 粒子效果配置
export const PARTICLE_CONFIG = {
  hit: {
    count: 8,
    speed: 3,
    lifetime: 500,
    size: 4,
    color: '#ff4444',
  },
  heal: {
    count: 6,
    speed: 2,
    lifetime: 800,
    size: 5,
    color: '#00ff88',
  },
  levelup: {
    count: 20,
    speed: 4,
    lifetime: 1000,
    size: 6,
    color: '#ffdd00',
  },
  skill: {
    count: 12,
    speed: 3,
    lifetime: 600,
    size: 5,
    color: '#00aaff',
  },
  surge: {
    count: 15,
    speed: 5,
    lifetime: 400,
    size: 8,
    color: '#ff0000',
  },
}

export function getExperienceForLevel(level: number): number {
  if (level >= GAME_CONFIG.experienceToLevel.length) {
    // 超过配置的等级，使用公式计算
    const lastExp = GAME_CONFIG.experienceToLevel[GAME_CONFIG.experienceToLevel.length - 1] ?? 3200
    const extraLevels = level - GAME_CONFIG.experienceToLevel.length + 1
    return lastExp + extraLevels * 1000
  }
  return GAME_CONFIG.experienceToLevel[level] ?? 0
}

export function getDifficultyMultiplier(survivalTimeMs: number): number {
  const minutes = survivalTimeMs / 60000
  return 1 + minutes * GAME_CONFIG.difficultyScale
}
