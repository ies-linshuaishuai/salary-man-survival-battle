// ============================================================
// 打工人配置 - 定义可选角色
// ============================================================

import type { PlayerConfig } from '@/types/game.types'

export const PLAYERS_CONFIG: Record<string, PlayerConfig> = {
  // ==================== 普通打工人 ====================
  normal_worker: {
    id: 'normal_worker',
    name: '普通打工人',
    emoji: '🧑‍💼',
    avatar: undefined,
    baseHealth: 100,
    baseSpeed: 5,
    healthGrowth: 20,
    passive: undefined,
    startingSkills: [],
  },

  // ==================== 老油条 ====================
  veteran: {
    id: 'veteran',
    name: '老油条',
    emoji: '🧓',
    avatar: undefined,
    baseHealth: 80,
    baseSpeed: 4,
    healthGrowth: 15,
    passive: {
      type: 'dodge_chance',
      value: 0.1, // 10%闪避几率
      description: '职场经验丰富，有10%几率闪避攻击',
    },
    startingSkills: ['fake_busy'],
  },

  // ==================== 卷王 ====================
  workaholic: {
    id: 'workaholic',
    name: '卷王',
    emoji: '💪',
    avatar: undefined,
    baseHealth: 120,
    baseSpeed: 6,
    healthGrowth: 25,
    passive: {
      type: 'exp_bonus',
      value: 0.2, // 20%经验加成
      description: '疯狂内卷，经验获取提高20%',
    },
    startingSkills: [],
  },

  // ==================== 摸鱼达人 ====================
  slacker: {
    id: 'slacker',
    name: '摸鱼达人',
    emoji: '🐟',
    avatar: undefined,
    baseHealth: 90,
    baseSpeed: 5.5,
    healthGrowth: 18,
    passive: {
      type: 'health_regen',
      value: 2, // 每秒恢复2点生命
      description: '摸鱼养生，每秒恢复2点生命',
    },
    startingSkills: ['stealth_mode'],
  },
}

export function getPlayerConfig(id: string): PlayerConfig | undefined {
  return PLAYERS_CONFIG[id]
}

export function getAllPlayerConfigs(): PlayerConfig[] {
  return Object.values(PLAYERS_CONFIG)
}

export function getDefaultPlayerId(): string {
  return 'normal_worker'
}
