# 双截龙风格横版闯关游戏

基于 HTML5 + Phaser.js 开发的横版闯关游戏。

## 技术栈

- HTML5 Canvas
- Phaser.js 3.80.1
- JavaScript
- Web Audio API

## 功能特性

### 横版卷轴场景
- 多层背景（远景、中景、近景）
- 视差滚动效果
- 不同关卡有不同主题

### 角色控制与动画系统
- WASD 移动（玩家1）
- 方向键移动（玩家2）
- 轻攻击(J/1)、中攻击(K/2)、重攻击(L/3)
- 状态机控制待机、行走、跳跃、攻击等状态
- 伤害判定与受击硬直

### 战斗系统
- 攻击框与受击框碰撞检测
- 连招系统（轻-轻-轻、轻-轻-中、中-中-重、轻-中-重）
- 连击数显示与音效反馈

### 敌人AI与波次生成
- 巡逻 -> 追击 -> 攻击 状态机
- 三种敌人类型：普通、精英、BOSS
- 按波次生成敌人

### 双人合作模式
- 本地双人游戏
- 独立的控制方案

### 打击感增强
- 屏幕震动效果
- Web Audio 生成音效
- 粒子特效（火花、受击效果）

## 游戏关卡

- **第一关 - 街头**：城市街头场景，普通敌人
- **第二关 - 工厂**：工厂内部场景，精英敌人
- **第三关 - BOSS战**：最终BOSS战

## 操作说明

### 玩家1
- 移动：W A S D
- 轻攻击：J
- 中攻击：K
- 重攻击：L

### 玩家2
- 移动：↑ ↓ ← →
- 轻攻击：数字键 1
- 中攻击：数字键 2
- 重攻击：数字键 3

## 运行说明

1. 确保你的电脑安装了现代浏览器（Chrome、Firefox、Edge等）
2. 直接在浏览器中打开 `index.html` 文件
3. 选择关卡开始游戏

### 使用本地服务器（推荐）

由于浏览器安全策略，建议使用本地服务器运行：

#### 方法1：使用 Python
```bash
# Python 3
python -m http.server 8000

# 然后访问 http://localhost:8000
```

#### 方法2：使用 Node.js (http-server)
```bash
npm install -g http-server
http-server

# 然后访问 http://localhost:8080
```

#### 方法3：使用 VS Code Live Server
1. 在 VS Code 中安装 "Live Server" 扩展
2. 右键点击 `index.html`，选择 "Open with Live Server"

## 项目结构

```
gameFile8/
├── index.html              # 主入口文件
├── README.md               # 说明文档
└── src/
    ├── config/
    │   └── gameConfig.js   # 游戏配置文件
    ├── entities/
    │   ├── player.js       # 玩家类
    │   └── enemy.js        # 敌人类
    ├── scenes/
    │   └── gameScene.js    # 游戏场景
    ├── systems/
    │   ├── combatSystem.js # 战斗系统
    │   └── animationSystem.js # 动画系统
    ├── utils/
    │   ├── objectPool.js   # 对象池
    │   └── effects.js      # 特效管理器
    └── main.js             # 游戏初始化
```

## 开发说明

### 添加新关卡
在 `src/config/gameConfig.js` 的 `GameConfig.levels` 对象中添加新关卡配置。

### 修改敌人AI
在 `src/entities/enemy.js` 中修改敌人状态机和行为逻辑。

### 添加新特效
在 `src/utils/effects.js` 中添加新的粒子效果或屏幕特效。

## 注意事项

- 游戏使用 CDN 加载 Phaser.js，需要网络连接
- 建议使用现代浏览器以获得最佳性能
- 双人模式需要使用全尺寸键盘