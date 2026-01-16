// ============================================================
// 弹幕配置 - 定义所有可用的弹幕类型
// ============================================================

import type { BulletConfig } from '@/types/game.types'

export const BULLETS_CONFIG: Record<string, BulletConfig> = {
  // ==================== 电话狂魔的弹幕 ====================
  deadly_call: {
    id: 'deadly_call',
    name: '夺命连环Call',
    emoji: '📞',
    size: 20,
    speed: 6,
    damage: 25,
    color: '#FF4444',
    pattern: 'straight',
    effects: [
      {
        type: 'stun',
        duration: 500,
      },
    ],
  },

  missed_call: {
    id: 'missed_call',
    name: '未接来电',
    emoji: '📱',
    size: 15,
    speed: 4,
    damage: 10,
    color: '#FF6666',
    pattern: 'tracking',
  },

  voicemail: {
    id: 'voicemail',
    name: '语音轰炸',
    emoji: '🎤',
    size: 18,
    speed: 5,
    damage: 15,
    color: '#FF8888',
    pattern: 'wave',
  },

  // ==================== 群聊大师的弹幕 ====================
  teams_bomb: {
    id: 'teams_bomb',
    name: 'Teams轰炸',
    emoji: '👥',
    size: 25,
    speed: 3,
    damage: 20,
    color: '#6264A7',
    pattern: 'spread',
  },

  at_all: {
    id: 'at_all',
    name: '@所有人',
    emoji: '@',
    size: 22,
    speed: 5,
    damage: 30,
    color: '#E81123',
    pattern: 'straight',
    effects: [
      {
        type: 'slow',
        duration: 1000,
        value: 0.5,
      },
    ],
  },

  group_invite: {
    id: 'group_invite',
    name: '拉群邀请',
    emoji: '✉',
    size: 16,
    speed: 4,
    damage: 12,
    color: '#7B83EB',
    pattern: 'spiral',
  },

  // ==================== 进度催命的弹幕 ====================
  soul_question: {
    id: 'soul_question',
    name: '追魂问',
    emoji: '❓',
    size: 20,
    speed: 4,
    damage: 18,
    color: '#FFD700',
    pattern: 'tracking',
    effects: [
      {
        type: 'dot',
        duration: 2000,
        value: 5,
      },
    ],
  },

  ddl_bomb: {
    id: 'ddl_bomb',
    name: 'DDL炸弹',
    emoji: '💣',
    size: 30,
    speed: 2,
    damage: 40,
    color: '#FF0000',
    pattern: 'straight',
    effects: [
      {
        type: 'knockback',
        value: 100,
      },
    ],
  },

  progress_bar: {
    id: 'progress_bar',
    name: '进度条催命',
    emoji: '📊',
    size: 18,
    speed: 3,
    damage: 15,
    color: '#00AA00',
    pattern: 'wave',
  },

  overtime_notice: {
    id: 'overtime_notice',
    name: '加班通知',
    emoji: '🌙',
    size: 24,
    speed: 6,
    damage: 35,
    color: '#4B0082',
    pattern: 'straight',
    effects: [
      {
        type: 'slow',
        duration: 1500,
        value: 0.3,
      },
    ],
  },
}

export function getBulletConfig(id: string): BulletConfig | undefined {
  return BULLETS_CONFIG[id]
}

export function getAllBulletConfigs(): BulletConfig[] {
  return Object.values(BULLETS_CONFIG)
}
