// ============================================================
// 技能配置 - 定义所有可学习的技能
// ============================================================

import type { SkillConfig } from '@/types/game.types'

export const SKILLS_CONFIG: Record<string, SkillConfig> = {
  // ==================== 防御类技能 ====================
  fake_busy: {
    id: 'fake_busy',
    name: '假装在忙',
    description: '假装埋头工作，短暂获得无敌状态',
    icon: '💻',
    image: undefined,
    cost: 1,
    cooldown: 15000,
    type: 'shield',
    effect: {
      duration: 2000,
    },
  },

  coffee_break: {
    id: 'coffee_break',
    name: '咖啡续命',
    description: '喝杯咖啡回复生命值',
    icon: '☕',
    image: undefined,
    cost: 1,
    cooldown: 20000,
    type: 'heal',
    effect: {
      value: 30,
    },
  },

  thick_skin: {
    id: 'thick_skin',
    name: '脸皮加厚',
    description: '短时间内减少受到的伤害',
    icon: '🛡',
    image: undefined,
    cost: 2,
    cooldown: 25000,
    type: 'reduce_damage',
    effect: {
      duration: 5000,
      value: 0.5, // 减伤50%
    },
  },

  // ==================== 控制类技能 ====================
  meeting_trap: {
    id: 'meeting_trap',
    name: '会议陷阱',
    description: '让领导陷入无意义会议，减缓所有弹幕速度',
    icon: '🪤',
    image: undefined,
    cost: 2,
    cooldown: 30000,
    type: 'slow_bullets',
    effect: {
      duration: 4000,
      value: 0.4, // 速度降到40%
    },
  },

  blame_shift: {
    id: 'blame_shift',
    name: '甩锅大法',
    description: '清除屏幕上所有弹幕',
    icon: '🫗',
    image: undefined,
    cost: 3,
    cooldown: 45000,
    type: 'clear',
    effect: {
      radius: 9999, // 全屏清除
    },
  },

  // ==================== 机动类技能 ====================
  stealth_mode: {
    id: 'stealth_mode',
    name: '隐身摸鱼',
    description: '短暂隐身，免疫所有伤害',
    icon: '👻',
    image: undefined,
    cost: 2,
    cooldown: 20000,
    type: 'immunity',
    effect: {
      duration: 3000,
    },
  },

  emergency_exit: {
    id: 'emergency_exit',
    name: '紧急撤离',
    description: '快速冲刺躲避危险',
    icon: '🚪',
    image: undefined,
    cost: 1,
    cooldown: 8000,
    type: 'dash',
    effect: {
      value: 200, // 冲刺距离
      duration: 200, // 冲刺时间
    },
  },

  // ==================== 特殊技能 ====================
  union_power: {
    id: 'union_power',
    name: '工会力量',
    description: '嘲讽领导，使其攻击变得混乱',
    icon: '✊',
    image: undefined,
    cost: 3,
    cooldown: 40000,
    type: 'taunt',
    effect: {
      duration: 6000,
    },
  },

  phone_mute: {
    id: 'phone_mute',
    name: '手机静音',
    description: '免疫电话类弹幕',
    icon: '🔇',
    image: undefined,
    cost: 2,
    cooldown: 25000,
    type: 'immunity',
    effect: {
      duration: 5000,
      targetBullets: ['deadly_call', 'missed_call', 'voicemail'],
    },
  },

  leave_application: {
    id: 'leave_application',
    name: '请假条',
    description: '大量回复生命值，但需要较长冷却',
    icon: '📝',
    image: undefined,
    cost: 3,
    cooldown: 60000,
    type: 'heal',
    effect: {
      value: 60,
    },
  },
}

export function getSkillConfig(id: string): SkillConfig | undefined {
  return SKILLS_CONFIG[id]
}

export function getAllSkillConfigs(): SkillConfig[] {
  return Object.values(SKILLS_CONFIG)
}

export function getSkillsByType(type: string): SkillConfig[] {
  return Object.values(SKILLS_CONFIG).filter((skill) => skill.type === type)
}

export function getAffordableSkills(wisdomPoints: number, learnedSkills: string[]): SkillConfig[] {
  return Object.values(SKILLS_CONFIG).filter(
    (skill) => skill.cost <= wisdomPoints && !learnedSkills.includes(skill.id),
  )
}
