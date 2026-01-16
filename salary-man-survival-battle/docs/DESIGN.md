# 打工人生存战 - 需求分析与设计文档

## 1. 项目概述

### 1.1 项目背景
"打工人生存战"是一款以职场为主题的弹幕躲避游戏。玩家扮演一名普通打工人，需要躲避来自领导的各种"攻击"（如电话轰炸、群聊消息、进度追问等），尽可能存活更长时间。

### 1.2 核心玩法
- **弹幕躲避**: 玩家控制角色在画布中移动，躲避从领导位置发射的各种弹幕
- **升级成长**: 存活时间越长，获得的经验越多，升级后可以学习新技能
- **技能系统**: 通过"悟性点"学习各种职场生存技能，如"假装在忙"、"甩锅大法"等
- **领导冲击**: 满足特定条件时，领导会进入狂暴状态，发射大量弹幕

### 1.3 技术栈
- **前端框架**: Vue 3 (Composition API)
- **状态管理**: Pinia
- **渲染技术**: HTML5 Canvas
- **语言**: TypeScript
- **构建工具**: Vite

---

## 2. 需求分析

### 2.1 功能需求

#### 2.1.1 游戏核心功能
| 功能 | 描述 | 优先级 |
|------|------|--------|
| 角色移动 | 支持键盘(WASD/方向键)和鼠标/触摸控制 | P0 |
| 弹幕系统 | 多种弹幕模式（直线、追踪、扩散、螺旋、波浪） | P0 |
| 碰撞检测 | 玩家与弹幕的碰撞判定 | P0 |
| 生命系统 | 血量、受伤、死亡机制 | P0 |
| 领导AI | 自动发射弹幕，冲击机制 | P0 |

#### 2.1.2 成长系统
| 功能 | 描述 | 优先级 |
|------|------|--------|
| 经验获取 | 基于存活时间获得经验 | P0 |
| 升级机制 | 达到经验阈值后升级，回满血量 | P0 |
| 悟性点 | 升级获得悟性点，用于学习技能 | P0 |
| 技能学习 | 消耗悟性点学习新技能 | P1 |

#### 2.1.3 UI界面
| 功能 | 描述 | 优先级 |
|------|------|--------|
| 开始界面 | 角色选择、操作说明 | P0 |
| 游戏HUD | 血量、经验、技能槽、分数 | P0 |
| 技能面板 | 升级时显示，选择学习技能 | P1 |
| 结束界面 | 显示统计数据，重新开始 | P0 |
| 冲击警告 | 领导发怒时的警告提示 | P1 |

### 2.2 非功能需求

| 需求类型 | 描述 |
|----------|------|
| 性能 | 60 FPS 流畅运行，支持大量弹幕同屏 |
| 响应式 | 支持键盘、鼠标、触摸多种输入方式 |
| 可配置 | 所有游戏数据通过配置文件管理 |
| 可扩展 | 易于添加新角色、新领导、新弹幕、新技能 |

---

## 3. 系统设计

### 3.1 架构概览

```
┌─────────────────────────────────────────────────────────────┐
│                      Vue 3 Application                       │
├─────────────────────────────────────────────────────────────┤
│  Views          │  Components        │  UI Components        │
│  - MainView     │  - GameCanvas      │  - HealthBar          │
│                 │  - StartScreen     │  - SkillSlot          │
│                 │  - GameOverScreen  │  - BossAlert          │
│                 │  - SkillPanel      │                       │
│                 │  - BottomHUD       │                       │
├─────────────────────────────────────────────────────────────┤
│                      Pinia Store (gameStore)                 │
├─────────────────────────────────────────────────────────────┤
│                        Game Engine                           │
│  ┌──────────────┬──────────────┬──────────────┐             │
│  │ InputManager │ GameEngine   │ Collision    │             │
│  │              │ (Main Loop)  │ System       │             │
│  └──────────────┴──────────────┴──────────────┘             │
│  ┌──────────────┬──────────────┬──────────────┬────────────┐│
│  │ BulletSystem │ BossSystem   │ PlayerSystem │EffectSystem││
│  └──────────────┴──────────────┴──────────────┴────────────┘│
│  ┌──────────────────────────────────────────────────────────┐│
│  │                    CanvasRenderer                        ││
│  └──────────────────────────────────────────────────────────┘│
├─────────────────────────────────────────────────────────────┤
│                    Configuration Layer                       │
│  bosses.config │ bullets.config │ players.config │ skills   │
└─────────────────────────────────────────────────────────────┘
```

### 3.2 目录结构

```
src/
├── views/
│   └── MainView.vue              # 游戏主页面入口
├── components/
│   ├── game/
│   │   ├── GameCanvas.vue        # Canvas 容器组件
│   │   ├── StartScreen.vue       # 开始界面
│   │   ├── GameOverScreen.vue    # 游戏结束界面
│   │   ├── SkillPanel.vue        # 技能学习面板
│   │   └── BottomHUD.vue         # 底部状态栏
│   └── ui/
│       ├── HealthBar.vue         # 血条组件
│       ├── SkillSlot.vue         # 技能槽位
│       └── BossAlert.vue         # 领导冲击提示
├── game/
│   ├── core/
│   │   ├── GameEngine.ts         # 游戏主引擎
│   │   ├── InputManager.ts       # 输入管理
│   │   └── CollisionSystem.ts    # 碰撞检测
│   ├── entities/
│   │   ├── Player.ts             # 打工人实体
│   │   ├── Bullet.ts             # 弹幕实体
│   │   ├── Boss.ts               # 领导实体
│   │   └── Particle.ts           # 粒子效果
│   ├── systems/
│   │   ├── BulletSystem.ts       # 弹幕管理系统
│   │   ├── BossSystem.ts         # 领导行为系统
│   │   ├── PlayerSystem.ts       # 打工人系统
│   │   └── EffectSystem.ts       # 效果系统
│   └── renderer/
│       └── CanvasRenderer.ts     # Canvas 渲染器
├── config/
│   ├── bosses.config.ts          # 领导配置
│   ├── bullets.config.ts         # 弹幕配置
│   ├── players.config.ts         # 打工人配置
│   ├── skills.config.ts          # 技能配置
│   └── game.config.ts            # 游戏全局配置
├── stores/
│   └── gameStore.ts              # Pinia 状态管理
└── types/
    └── game.types.ts             # TypeScript 类型定义
```

### 3.3 核心模块设计

#### 3.3.1 游戏引擎 (GameEngine)

**职责**: 协调游戏主循环，管理各子系统

**主循环流程**:
```
┌─────────────┐
│   Start     │
└──────┬──────┘
       ▼
┌──────────────────────────────────────────┐
│              Game Loop (60 FPS)           │
│  ┌─────────────────────────────────────┐ │
│  │ 1. 处理输入 (InputManager)           │ │
│  │ 2. 更新玩家 (PlayerSystem)           │ │
│  │ 3. 更新领导 (BossSystem)             │ │
│  │ 4. 更新弹幕 (BulletSystem)           │ │
│  │ 5. 碰撞检测 (CollisionSystem)        │ │
│  │ 6. 效果处理 (EffectSystem)           │ │
│  │ 7. 清理过期对象                      │ │
│  │ 8. 渲染 (CanvasRenderer)             │ │
│  └─────────────────────────────────────┘ │
└──────────────────────────────────────────┘
       │
       ▼ (游戏结束)
┌─────────────┐
│    Stop     │
└─────────────┘
```

#### 3.3.2 状态管理 (Pinia Store)

**核心状态**:
```typescript
interface GameState {
  gameState: 'idle' | 'playing' | 'paused' | 'skill_select' | 'game_over'
  player: PlayerState | null
  boss: BossInstance | null
  bullets: BulletInstance[]
  particles: ParticleInstance[]
  score: number
  survivalTime: number
}
```

**状态流转**:
```
idle ──(开始游戏)──► playing ──(暂停)──► paused
                        │                   │
                        │ (升级)            │ (继续)
                        ▼                   │
                   skill_select ◄───────────┘
                        │
                        │ (选择完成)
                        ▼
                     playing ──(死亡)──► game_over
                                             │
                                             │ (重新开始)
                                             ▼
                                           idle
```

#### 3.3.3 碰撞系统 (CollisionSystem)

**碰撞检测算法**: 圆形碰撞检测

```typescript
function checkCollision(player: Position, bullet: Position, radius1: number, radius2: number): boolean {
  const dx = player.x - bullet.x
  const dy = player.y - bullet.y
  const distance = Math.sqrt(dx * dx + dy * dy)
  return distance < radius1 + radius2
}
```

**优化策略**:
- 无敌时间内跳过碰撞检测
- 每帧只处理第一次碰撞（因为有无敌时间）

---

## 4. 配置系统设计

### 4.1 领导配置 (bosses.config.ts)

```typescript
interface BossConfig {
  id: string
  name: string                    // 领导名称
  avatar?: string                 // 头像图片（预留）
  surgeImage?: string             // 冲击插画（预留）
  surgeCondition: SurgeCondition  // 冲击触发条件
  bullets: string[]               // 可使用的弹幕ID列表
  traits: BossTrait[]             // 特性
  fireRate: number                // 基础发射频率(ms)
  surgeFireRate: number           // 冲击时发射频率
  surgeDuration: number           // 冲击持续时间(ms)
}

interface SurgeCondition {
  type: 'time' | 'health' | 'random' | 'combo'
  threshold?: number              // 阈值
  probability?: number            // 概率 (0-1)
  cooldown: number                // 冷却时间(ms)
}
```

**初始领导配置**:

| 领导 | 特点 | 主要弹幕 | 冲击条件 |
|------|------|----------|----------|
| 电话狂魔 | 攻击频率高 | 夺命连环Call、未接来电、语音轰炸 | 每15秒 |
| 群聊大师 | 混乱攻击 | Teams轰炸、@所有人、拉群邀请 | 玩家血量<50% |
| 进度催命 | 高伤害 | 追魂问、DDL炸弹、进度条、加班通知 | 玩家无伤8秒 |

### 4.2 弹幕配置 (bullets.config.ts)

```typescript
interface BulletConfig {
  id: string
  name: string                    // 技能名称
  emoji: string                   // 显示的emoji
  size: number                    // 碰撞半径
  speed: number                   // 移动速度
  damage: number                  // 伤害值
  color: string                   // 颜色
  pattern: BulletPattern          // 弹道模式
  effects?: BulletEffect[]        // 附加效果
}

type BulletPattern = 'straight' | 'tracking' | 'spread' | 'spiral' | 'wave'

interface BulletEffect {
  type: 'stun' | 'heal' | 'slow' | 'dot' | 'knockback'
  duration?: number
  value?: number
}
```

**弹道模式说明**:

| 模式 | 描述 | 实现方式 |
|------|------|----------|
| straight | 直线飞行 | 固定速度向目标方向移动 |
| tracking | 追踪玩家 | 每帧调整角度朝向玩家 |
| spread | 扇形扩散 | 同时发射多发，角度均匀分布 |
| spiral | 螺旋旋转 | 角度随时间递增 |
| wave | 波浪前进 | 在垂直方向添加正弦波动 |

### 4.3 打工人配置 (players.config.ts)

```typescript
interface PlayerConfig {
  id: string
  name: string                    // 角色名称
  emoji: string                   // 显示emoji
  avatar?: string                 // 头像（预留）
  baseHealth: number              // 基础血量
  baseSpeed: number               // 基础移动速度
  healthGrowth: number            // 每级血量成长
  passive?: PassiveAbility        // 被动能力
  startingSkills?: string[]       // 初始技能
}

interface PassiveAbility {
  type: 'dodge_chance' | 'damage_reduction' | 'health_regen' | 'exp_bonus'
  value: number
  description: string
}
```

**初始角色配置**:

| 角色 | 血量 | 速度 | 被动能力 |
|------|------|------|----------|
| 普通打工人 | 100 | 5 | 无 |
| 老油条 | 80 | 4 | 10%闪避几率 |
| 卷王 | 120 | 6 | 20%经验加成 |
| 摸鱼达人 | 90 | 5.5 | 每秒恢复2点生命 |

### 4.4 技能配置 (skills.config.ts)

```typescript
interface SkillConfig {
  id: string
  name: string                    // 技能名称
  description: string             // 描述
  icon: string                    // 图标emoji
  image?: string                  // 技能插画（预留）
  cost: number                    // 学习所需悟性点
  cooldown: number                // CD时间(ms)
  type: SkillType
  effect: SkillEffect
}

type SkillType =
  | 'immunity'      // 免疫
  | 'clear'         // 清屏
  | 'reduce_damage' // 减伤
  | 'slow_bullets'  // 减速弹幕
  | 'taunt'         // 嘲讽
  | 'heal'          // 回血
  | 'shield'        // 护盾
  | 'dash'          // 冲刺
```

**技能列表**:

| 技能 | 类型 | 费用 | CD | 效果 |
|------|------|------|-----|------|
| 假装在忙 | 护盾 | 1 | 15s | 2秒无敌 |
| 咖啡续命 | 回血 | 1 | 20s | 回复30血 |
| 脸皮加厚 | 减伤 | 2 | 25s | 5秒内减伤50% |
| 会议陷阱 | 减速 | 2 | 30s | 4秒内弹幕速度降至40% |
| 甩锅大法 | 清屏 | 3 | 45s | 清除所有弹幕 |
| 隐身摸鱼 | 免疫 | 2 | 20s | 3秒无敌 |
| 紧急撤离 | 冲刺 | 1 | 8s | 快速位移 |
| 工会力量 | 嘲讽 | 3 | 40s | 6秒内领导攻击混乱 |
| 手机静音 | 免疫 | 2 | 25s | 5秒免疫电话类弹幕 |
| 请假条 | 回血 | 3 | 60s | 回复60血 |

---

## 5. 游戏机制详解

### 5.1 领导冲击机制

**触发条件（非完全随机）**:

```
┌─────────────────────────────────────────────────────────┐
│                    冲击触发检测                          │
├─────────────────────────────────────────────────────────┤
│  检查冷却时间是否结束                                    │
│         │                                               │
│         ▼                                               │
│  根据 surgeCondition.type 判断：                        │
│                                                         │
│  time:   经过 threshold 秒后触发                        │
│  health: 玩家血量低于 threshold% 时触发                 │
│  combo:  玩家连续无伤 threshold 秒后触发                │
│  random: 每秒有 probability 概率触发                    │
│                                                         │
│         │                                               │
│         ▼                                               │
│  触发冲击：                                             │
│  1. 显示警告动画                                        │
│  2. 切换到 surgeFireRate                               │
│  3. 持续 surgeDuration 毫秒                            │
│  4. 结束后进入冷却                                      │
└─────────────────────────────────────────────────────────┘
```

### 5.2 升级与悟性点系统

**经验获取**:
- 基础: 每秒获得 10 经验
- 加成: 卷王被动 +20%

**升级所需经验**:
| 等级 | 累计经验 |
|------|----------|
| 1→2 | 100 |
| 2→3 | 250 |
| 3→4 | 450 |
| 4→5 | 700 |
| 5→6 | 1000 |
| ... | +1000/级 |

**升级奖励**:
1. 血量上限增加（基于角色 healthGrowth）
2. 当前血量回满
3. 获得 1 悟性点
4. 弹出技能选择面板

### 5.3 效果系统

**状态效果**:

| 效果 | 描述 | 实现 |
|------|------|------|
| stun | 眩晕 | 暂停玩家输入 |
| slow | 减速 | 降低移动速度 |
| dot | 持续伤害 | 每秒造成伤害 |
| knockback | 击退 | 强制位移 |

**无敌机制**:
- 受伤后获得 1 秒无敌时间
- 护盾技能提供更长的无敌时间
- 无敌期间闪烁显示

---

## 6. 渲染系统

### 6.1 Canvas 渲染层次

```
从下到上的渲染顺序:
1. 背景（网格 + 边框）
2. 弹幕（带光晕效果）
3. 玩家（emoji + 光环 + 状态效果）
4. 领导（平台 + emoji + 名称）
5. 粒子效果
6. 冲击警告（全屏闪烁 + 文字）
```

### 6.2 视觉效果

**粒子效果类型**:
| 类型 | 触发时机 | 表现 |
|------|----------|------|
| hit | 受伤 | 红色粒子爆发 |
| heal | 回血 | 绿色粒子上升 |
| levelup | 升级 | 黄色粒子环绕扩散 |
| skill | 使用技能 | 蓝色环形粒子 |
| surge | 领导冲击 | 红色大范围粒子 |

**屏幕震动**:
- 受伤: 轻微震动 (intensity: 5)
- 升级: 中等震动 (intensity: 8)
- 冲击: 强烈震动 (intensity: 15)
- 死亡: 最强震动 (intensity: 20)

---

## 7. 输入系统

### 7.1 支持的输入方式

| 输入方式 | 移动 | 技能 | 暂停 |
|----------|------|------|------|
| 键盘 | WASD / 方向键 | 1/2/3 或 Q/E/R | ESC / P |
| 鼠标 | 点击/拖动 | - | - |
| 触摸 | 触摸/滑动 | - | - |

### 7.2 输入优先级

鼠标/触摸控制具有更高优先级：
- 当检测到鼠标点击时，切换到鼠标控制模式
- 当检测到键盘按下时，切换回键盘控制模式

---

## 8. 扩展指南

### 8.1 添加新领导

1. 在 `bullets.config.ts` 中添加新弹幕类型
2. 在 `bosses.config.ts` 中添加领导配置
3. 在 `Boss.ts` 中添加 emoji 映射
4. 在 `BossSystem.ts` 中添加专属攻击模式

### 8.2 添加新技能

1. 在 `skills.config.ts` 中添加技能配置
2. 如需新技能类型，在 `game.types.ts` 中扩展 `SkillType`
3. 在 `PlayerSystem.ts` 的 `executeSkillEffect` 中实现效果

### 8.3 添加新角色

1. 在 `players.config.ts` 中添加角色配置
2. 如需新被动类型，在 `game.types.ts` 中扩展 `PassiveAbilityType`
3. 在 `PlayerSystem.ts` 的 `update` 中实现被动效果

---

## 9. 性能优化

### 9.1 已实现的优化

- **固定时间步长**: 使用 16.67ms 固定步长更新逻辑，保证物理模拟一致性
- **对象池预留**: 弹幕和粒子使用 ID 计数器，便于后续实现对象池
- **早期退出**: 无敌状态跳过碰撞检测
- **批量清理**: 统一清理过期对象

### 9.2 后续优化方向

- 空间分区（四叉树）优化碰撞检测
- 对象池复用弹幕和粒子对象
- Web Worker 处理物理计算
- Canvas 离屏渲染

---

## 10. 验证清单

- [x] 打工人可以移动躲避弹幕
- [x] 领导按条件释放技能
- [x] 领导冲击时显示提示
- [x] 被击中时触发效果（眩晕等）
- [x] 升级时弹出技能面板
- [x] 技能可学习并使用
- [x] 底部 HUD 正确显示状态
- [x] TypeScript 类型检查通过
- [x] 开发服务器正常运行

---

## 附录 A: 类型定义速查

```typescript
// 游戏状态
type GameState = 'idle' | 'playing' | 'paused' | 'skill_select' | 'game_over'

// 弹幕模式
type BulletPattern = 'straight' | 'tracking' | 'spread' | 'spiral' | 'wave'

// 弹幕效果
type BulletEffectType = 'stun' | 'heal' | 'slow' | 'dot' | 'knockback'

// 技能类型
type SkillType = 'immunity' | 'clear' | 'reduce_damage' | 'slow_bullets' | 'taunt' | 'heal' | 'shield' | 'dash'

// 被动类型
type PassiveAbilityType = 'dodge_chance' | 'damage_reduction' | 'health_regen' | 'exp_bonus'

// 冲击条件
type SurgeConditionType = 'time' | 'health' | 'random' | 'combo'

// 粒子类型
type ParticleType = 'hit' | 'heal' | 'levelup' | 'skill' | 'surge'
```

---

*文档版本: 1.0*
*最后更新: 2026-01-16*
