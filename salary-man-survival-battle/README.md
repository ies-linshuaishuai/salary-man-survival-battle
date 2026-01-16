# 打工人生存战 (Worker Survival Battle)

一款以职场为主题的弹幕躲避游戏，使用 Vue 3 + Canvas 开发。

## 快速开始

```bash
# 安装依赖
npm install

# 启动开发服务器
npm run dev

# 访问游戏
# http://localhost:5173/main
```

## 游戏玩法

### 目标
躲避来自领导的各种"攻击"，尽可能存活更长时间！

### 操作方式
| 操作 | 按键 |
|------|------|
| 移动 | WASD / 方向键 / 鼠标 / 触摸 |
| 技能1 | 1 / Q |
| 技能2 | 2 / E |
| 技能3 | 3 / R |
| 暂停 | ESC / P |

### 角色

| 角色 | 特点 |
|------|------|
| 普通打工人 | 均衡型，无特殊能力 |
| 老油条 | 10% 闪避几率 |
| 卷王 | 20% 经验加成 |
| 摸鱼达人 | 每秒恢复 2 点生命 |

### 领导

| 领导 | 攻击特点 |
|------|----------|
| 电话狂魔 | 高频率攻击，每 15 秒发怒 |
| 群聊大师 | 扩散攻击，玩家血量低时发怒 |
| 进度催命 | 高伤害追踪，玩家无伤 8 秒后发怒 |

## 技术栈

- **Vue 3** - 前端框架 (Composition API)
- **Pinia** - 状态管理
- **TypeScript** - 类型安全
- **Canvas** - 游戏渲染
- **Vite** - 构建工具

## 项目结构

```
src/
├── views/MainView.vue          # 游戏主页面
├── components/
│   ├── game/                   # 游戏组件
│   └── ui/                     # UI 组件
├── game/
│   ├── core/                   # 游戏核心引擎
│   ├── entities/               # 游戏实体
│   ├── systems/                # 游戏系统
│   └── renderer/               # 渲染器
├── config/                     # 配置文件
├── stores/                     # Pinia 状态
└── types/                      # TypeScript 类型
```

## 开发命令

```bash
npm run dev          # 启动开发服务器
npm run build        # 构建生产版本
npm run type-check   # TypeScript 类型检查
npm run lint         # 代码检查
npm run test:unit    # 单元测试
npm run test:e2e     # E2E 测试
```

## 扩展开发

详细的设计文档和扩展指南请参考 [docs/DESIGN.md](./docs/DESIGN.md)

### 添加新领导
1. 在 `config/bullets.config.ts` 添加弹幕
2. 在 `config/bosses.config.ts` 添加领导配置

### 添加新技能
1. 在 `config/skills.config.ts` 添加技能配置
2. 在 `game/systems/PlayerSystem.ts` 实现效果

### 添加新角色
1. 在 `config/players.config.ts` 添加角色配置

## IDE 配置

推荐使用 [VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) 插件

## 许可证

MIT
