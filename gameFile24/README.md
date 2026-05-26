# 功夫 - 武侠江湖

## 游戏简介

一款基于 HTML5 + CSS3 + JavaScript + Canvas + WebGL + Phaser.js + Web Audio API 开发的武侠题材回合制RPG游戏。

## 运行方式

### 方式一：直接打开（推荐）
由于游戏使用 ES Modules，需要通过 HTTP 服务器运行，不能直接双击 index.html。

### 方式二：使用 Python 启动服务器
```bash
# Python 3
python -m http.server 8080

# Python 2
python -m SimpleHTTPServer 8080
```

### 方式三：使用 Node.js
```bash
npx http-server -p 8080
```

### 方式四：使用 VS Code Live Server 插件
安装 Live Server 插件后，右键 index.html 选择 "Open with Live Server"

然后在浏览器中访问：http://localhost:8080

## 游戏操作

| 按键 | 功能 |
|------|------|
| W / A / S / D | 移动角色（预留扩展） |
| J | 普通攻击 |
| K | 释放当前选中的技能 |
| 1 - 4 | 快速切换技能 |
| TAB | 切换攻击目标 |
| ESC | 返回主菜单 |
| 鼠标点击 | 点击敌人选择目标 |

## 游戏特色

### 三大职业
- **武者**：近战攻击，高生命高防御
- **气宗**：远程法术，高攻击高法力
- **药师**：治疗辅助，恢复与控制

### 武器系统
- **剑系**：武者专用，平衡攻击与暴击
- **杖系**：气宗专用，增强法力输出
- **弓系**：药师专用，高攻击高暴击

### 战斗系统
- 回合制自动战斗，攻速决定出手顺序
- 技能分为：普通攻击、特殊技能、必杀技
- 属性克制系统（火克风、风克土、土克水、水克火）
- 状态效果：灼烧、中毒、麻痹等

### 十个关卡
1. 新手村 - 森林
2. 黑风寨 - 森林
3. 毒雾林 - 森林
4. 荒漠绿洲 - 沙漠
5. 古城遗迹 - 城堡
6. 烈焰谷 - 沙漠
7. 暗影森林 - 森林
8. 剑魔峰 - 城堡（BOSS）
9. 魔界入口 - 沙漠（BOSS）
10. 武林之巅 - 城堡（BOSS）

## 代码结构

```
gameFile24/
├── index.html              # 入口HTML
├── css/
│   └── style.css           # 样式文件
├── js/
│   ├── main.js             # 主入口
│   ├── config.js           # 游戏配置
│   ├── data/               # 数据定义
│   │   ├── skills.js       # 技能数据
│   │   ├── weapons.js      # 武器数据
│   │   ├── enemies.js      # 敌人数据
│   │   └── levels.js       # 关卡数据
│   ├── entities/           # 实体类
│   │   └── Character.js    # 角色实体
│   ├── systems/            # 游戏系统
│   │   ├── BattleSystem.js # 战斗系统
│   │   ├── SkillSystem.js  # 技能系统
│   │   ├── EquipmentSystem.js # 装备系统
│   │   └── AttributeSystem.js # 属性系统
│   ├── scenes/             # 场景
│   │   ├── BootScene.js    # 启动场景
│   │   ├── MenuScene.js    # 主菜单场景
│   │   └── BattleScene.js  # 战斗场景
│   └── audio/              # 音频
│       └── AudioManager.js # 音频管理器
└── assets/                 # 资源目录（预留）
```

## 技术栈

- **HTML5 Canvas / WebGL**：通过 Phaser.js 渲染
- **Phaser.js 3.70.0**：游戏引擎
- **Web Audio API**：音效和背景音乐
- **ES Modules**：模块化代码组织

## 关卡快速测试

在主菜单页面，底部有快速关卡选择按钮（1-10），点击可直接进入对应关卡。

## 浏览器兼容

推荐使用 Chrome、Firefox、Edge 等现代浏览器。

## 注意事项

1. 首次加载可能需要几秒时间，请耐心等待
2. 建议使用全屏窗口获得最佳体验
3. 游戏使用 Web Audio API，部分浏览器可能需要用户交互后才能播放声音
