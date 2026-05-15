# 街头霸王 - 动作格斗游戏

一款经典街机风格的2D格斗游戏，使用HTML5 + Phaser.js开发。

## 技术栈

- **HTML5** - 页面结构
- **CSS3** - 样式布局
- **JavaScript** - 游戏逻辑
- **Canvas/WebGL** - 图形渲染 (通过Phaser.js)
- **Phaser.js** - 游戏框架
- **Web Audio API** - 音效系统

## 功能特点

### 经典格斗机制

- **即时指令输入**：键盘方向键（↑↓←→）配合功能键实现移动、跳跃、蹲防、轻/中/重攻击
- **物理碰撞与受击反馈**：真实的打击力度计算，角色受击后呈现硬直状态
- **防御与反击系统**：格挡机制，成功防御可积累能量槽
- **能量系统**：释放超必杀技需要能量
- **连击系统**：连续攻击会累积连击数，触发特殊效果

### 角色系统

- **玩家角色**：完整的格斗动作系统
- **AI对手**：智能AI，难度随关卡递增
- **Boss角色**：特殊Boss战，多阶段变身机制

### 多样化竞技模式

1. **街机模式 (Arcade Mode)**
   - 30个难度递增的关卡
   - 包含Boss关卡（第10、20、30关）
   - 连胜晋级机制

2. **关卡选择 (Level Select)**
   - 直通测试每个关卡
   - 直观的关卡难度显示
   - Boss关卡特殊标记

3. **训练模式 (Training Mode)**
   - 无限生命值练习
   - 招式练习
   - 位置重置功能

### 视觉特效

- **卡通渲染风格**
- **动态打击特效**：攻击命中时屏幕震动、粒子飞溅、闪光效果
- **连击全屏特效**：连击达到一定次数激活
- **Boss阶段提示**：Boss变身时的特效

## 操作说明

### 基础操作

| 按键 | 功能 |
|------|------|
| ↑ | 跳跃 |
| ↓ | 下蹲 |
| ← | 后退 |
| → | 前进 |
| ← + → | 格挡 |
| J | 轻拳 |
| K | 中拳 |
| L | 重拳 |
| U | 轻踢 |
| I | 中踢 |
| O | 重踢 |

### 特殊技

| 指令 | 招式 | 消耗 |
|------|------|------|
| ↓ → + J | 波动拳 (Hadouken) | 25能量 |

## 运行说明

### 快速开始

1. 直接在浏览器中打开 `index.html` 文件
2. 游戏会自动加载CDN资源，无需安装依赖
3. 按照屏幕提示操作即可

### 浏览器要求

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## 项目结构

```
gameFile17/
├── index.html              # 主入口文件
├── README.md               # 游戏说明文档
├── src/
│   ├── main.js             # 游戏主配置
│   ├── utils/
│   │   ├── constants.js    # 游戏常量定义
│   │   └── helpers.js      # 工具函数
│   ├── systems/
│   │   ├── InputSystem.js  # 输入系统
│   │   ├── CombatSystem.js # 战斗系统
│   │   ├── PhysicsSystem.js# 物理系统
│   │   └── AudioSystem.js  # 音效系统
│   ├── characters/
│   │   ├── Fighter.js      # 基础角色类
│   │   ├── Player.js       # 玩家角色
│   │   ├── AI.js           # AI角色
│   │   └── Boss.js         # Boss角色
│   ├── ui/
│   │   ├── HUD.js          # 游戏界面
│   │   ├── Menu.js         # 主菜单
│   │   └── LevelSelect.js  # 关卡选择
│   └── scenes/
│       ├── BootScene.js    # 启动场景
│       ├── PreloadScene.js # 预加载场景
│       ├── MenuScene.js    # 菜单场景
│       ├── LevelSelectScene.js # 关卡选择场景
│       ├── BattleScene.js  # 战斗场景
│       └── TrainingScene.js # 训练场景
├── assets/
│   ├── images/
│   ├── audio/
│   └── fonts/
└── levels/
```

## 关卡列表

游戏共有30个关卡，其中：
- 第10关：铁壁王刚 (Boss)
- 第20关：闪电侠李 (Boss)
- 第30关：拳王泰森 (最终Boss)

## 系统架构

### 核心系统

1. **输入系统 (InputSystem)**
   - 键盘事件监听
   - 指令序列记录
   - 出招判定

2. **战斗系统 (CombatSystem)**
   - 攻击判定
   - 伤害计算
   - 受击反馈
   - 连击计数

3. **物理系统 (PhysicsSystem)**
   - 重力模拟
   - 碰撞检测
   - 投射物管理
   - 位置约束

4. **音效系统 (AudioSystem)**
   - Web Audio API 合成音效
   - 打击音效
   - 特效音效

### 角色状态机

每个角色拥有完整的状态管理：
- 空闲 (Idle)
- 移动 (Walk)
- 跳跃 (Jump)
- 下蹲 (Crouch)
- 格挡 (Block)
- 攻击 (Attack)
- 受击 (Hit)
- 硬直 (Stun)

## 开发说明

### 添加新关卡

在 `src/utils/constants.js` 的 `LEVELS` 数组中添加：

```javascript
{
    id: 31,
    name: '新关卡名称',
    difficulty: 8.0,  // 难度系数
    boss: true/false, // 是否Boss关
    bossName: 'Boss名称' // 仅Boss关需要
}
```

### 添加新招式

1. 在 `src/characters/Fighter.js` 中添加攻击方法
2. 在 `src/systems/InputSystem.js` 中添加指令判定
3. 在 `src/utils/constants.js` 中配置攻击属性

## 游戏截图

(在浏览器中打开游戏即可体验)

## 版本历史

### v1.0 (2024)
- 完整的格斗游戏核心机制
- 30个关卡，包含3个Boss战
- 街机模式、关卡选择、训练模式
- 完整的音效系统
- 响应式界面设计

## 许可证

本项目仅供学习和娱乐使用。

## 致谢

- Phaser.js 游戏框架
- Web Audio API 社区
- 所有经典街机格斗游戏的灵感
