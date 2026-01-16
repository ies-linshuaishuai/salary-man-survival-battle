// ============================================================
// 领导配置 - 定义所有领导的属性和行为
// ============================================================

import type { BossConfig } from '@/types/game.types'

export const BOSSES_CONFIG: Record<string, BossConfig> = {
  // ==================== 电话狂魔 ====================
  phone_maniac: {
    id: 'phone_maniac',
    name: '电话狂魔',
    avatar: undefined, // 预留头像
    surgeImage: undefined, // 预留冲击插画
    surgeCondition: {
      type: 'time',
      threshold: 15, // 每15秒触发一次冲击
      cooldown: 20000, // 20秒冷却
    },
    bullets: ['deadly_call', 'missed_call', 'voicemail'],
    traits: [
      {
        type: 'aggressive',
        value: 1.3, // 攻击频率提高30%
      },
    ],
    fireRate: 800, // 每800毫秒发射一次
    surgeFireRate: 200, // 冲击时每200毫秒发射
    surgeDuration: 3000, // 冲击持续3秒
  },

  // ==================== 群聊大师 ====================
  group_master: {
    id: 'group_master',
    name: '群聊大师',
    avatar: undefined,
    surgeImage: undefined,
    surgeCondition: {
      type: 'health',
      threshold: 50, // 玩家血量低于50%时触发
      cooldown: 25000,
    },
    bullets: ['teams_bomb', 'at_all', 'group_invite'],
    traits: [
      {
        type: 'chaotic',
        value: 1.0,
      },
    ],
    fireRate: 1000,
    surgeFireRate: 150,
    surgeDuration: 4000,
  },

  // ==================== 进度催命 ====================
  deadline_demon: {
    id: 'deadline_demon',
    name: '进度催命',
    avatar: undefined,
    surgeImage: undefined,
    surgeCondition: {
      type: 'combo',
      threshold: 8, // 玩家连续躲避8秒无伤
      cooldown: 18000,
    },
    bullets: ['soul_question', 'ddl_bomb', 'progress_bar', 'overtime_notice'],
    traits: [
      {
        type: 'methodical',
        value: 1.0,
      },
      {
        type: 'patient',
        value: 1.5, // 伤害提高50%
      },
    ],
    fireRate: 1200,
    surgeFireRate: 250,
    surgeDuration: 5000,
  },
}

export function getBossConfig(id: string): BossConfig | undefined {
  return BOSSES_CONFIG[id]
}

export function getAllBossConfigs(): BossConfig[] {
  return Object.values(BOSSES_CONFIG)
}

export function getRandomBossId(): string {
  const ids = Object.keys(BOSSES_CONFIG)
  return ids[Math.floor(Math.random() * ids.length)] || 'phone_maniac'
}
