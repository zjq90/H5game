# 🏹 弓箭手对决 - Archers Battle

一款基于 Phaser.js 开发的 2D 弓箭对战游戏。

## 技术栈

- **HTML5 + CSS3 + JavaScript**
- **Phaser.js 3.x** - 游戏引擎
- **Web Audio API** - 音效系统
- **Canvas** - 游戏渲染

## 游戏特性

### 🎭 角色系统
- **战士弓箭手**：平衡型，基础攻击力高，技能为强力射击
- **疾风射手**：速度型，攻击速度快，技能为疾风步
- **狙击大师**：远程型，射程远，技能为致命一击
- **魔法弓手**：法术型，技能为箭雨，造成范围伤害

### 🎮 对战模式
- 玩家 vs AI 电脑
- 三种难度：简单、普通、困难
- AI 具有智能行为：接近、撤退、闪避

### 🛡️ 道具系统
- **爆炸箭**：造成范围伤害
- **毒箭**：持续伤害效果
- **护盾**：提供防御加成
- **加速鞋**：提升移动速度
- **治疗药水**：恢复生命值

### 🗺️ 关卡地图
1. **神秘森林** - 茂密的树木作为掩体
2. **沙漠遗迹** - 沙丘和石柱
3. **古堡战场** - 墙壁和障碍物

### 🎯 操作方式
| 操作 | 按键 |
|------|------|
| 移动 | WASD 键 |
| 瞄准 | 鼠标移动 |
| 射击 | 鼠标左键 |
| 技能 | Q 键 |

## 快速开始

### 方法一：直接打开
1. 直接在浏览器中打开 `index.html` 文件
2. 确保网络连接正常（需要加载 Phaser.js CDN）

### 方法二：使用本地服务器
推荐使用本地服务器以获得更好的体验：

#### 使用 Python
```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

#### 使用 Node.js (http-server)
```bash
npm install -g http-server
http-server
```

#### 使用 VS Code Live Server
1. 安装 "Live Server" 扩展
2. 右键 `index.html` → "Open with Live Server"

打开浏览器访问：`http://localhost:8000`

## 游戏流程

1. **主菜单** → 点击开始游戏
2. **战斗准备** → 选择难度和关卡
3. **角色选择** → 选择你的弓箭手角色
4. **开始战斗** → 使用 WASD 移动，鼠标瞄准射击
5. **结算界面** → 查看战斗结果和奖励

## 项目结构

```
gameFile21/
├── index.html           # 主入口文件
├── css/
│   └── style.css        # 游戏样式
├── js/
│   ├── main.js          # 游戏入口
│   ├── config/
│   │   └── gameConfig.js    # 游戏配置和数据
│   ├── scenes/
│   │   └── GameScene.js     # 游戏场景
│   ├── entities/
│   │   ├── Character.js     # 角色类
│   │   └── Arrow.js         # 箭矢类
│   ├── systems/
│   │   └── AIController.js  # AI 控制器
│   └── utils/
│       ├── gameState.js     # 游戏状态管理
│       ├── uiManager.js     # UI 管理器
│       └── audioManager.js  # 音效管理器
├── assets/              # 资源目录
│   ├── images/
│   └── audio/
└── levels/              # 关卡数据
```

## 核心系统说明

### 物理系统
- 箭矢具有真实的抛物线轨迹
- 重力影响箭矢飞行
- 障碍物阻挡箭矢和角色移动

### 技能系统
- 每个角色有独特技能
- 技能需要能量才能施放
- 技能有冷却时间

### 音效系统
- 使用 Web Audio API 生成音效
- 射击、命中、技能、爆炸等音效
- 胜利/失败音乐

### 存档系统
- 金币和解锁角色自动保存到 localStorage
- 游戏统计数据持久化

## 浏览器兼容性

- Chrome 60+ (推荐)
- Firefox 55+
- Safari 12+
- Edge 79+

## 开发说明

### 修改游戏配置
编辑 `js/config/gameConfig.js` 可以：
- 添加新角色
- 调整属性数值
- 添加新道具
- 修改关卡布局
- 调整 AI 难度

### 添加新角色
在 `CHARACTERS` 数组中添加新对象：
```javascript
{
    id: 'new_char',
    name: '新角色名称',
    emoji: '🎯',
    color: '#ff0000',
    stats: {
        maxHealth: 100,
        attack: 25,
        attackSpeed: 1.5,
        moveSpeed: 180,
        range: 450
    },
    skill: {
        name: '技能名称',
        description: '技能描述',
        cooldown: 8000,
        damageMultiplier: 2,
        energyCost: 30
    },
    price: 500,
    unlocked: false
}
```

### 调整难度
在 `DIFFICULTY` 对象中修改：
```javascript
easy: {
    aiAccuracy: 0.4,        // AI 命中率
    aiAttackSpeed: 0.7,     // AI 攻击速度倍率
    aiMoveSpeed: 0.8,       // AI 移动速度倍率
    rewardMultiplier: 1      // 奖励倍率
}
```

## 已知问题

1. 首次加载可能需要较长时间（加载 Phaser.js CDN）
2. 在某些移动浏览器上触控可能不够精准

## 许可证

MIT License - 自由使用和修改

---

祝您游戏愉快！ 🎮
