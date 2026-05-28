window.CircuitGame = window.CircuitGame || {};

CircuitGame.LevelData = {
    TOTAL_LEVELS: 100,

    getLevel: function (levelNum) {
        if (levelNum < 1 || levelNum > this.TOTAL_LEVELS) return null;
        var template;
        if (levelNum <= 5) {
            template = this._tutorialLevels[levelNum - 1];
        } else if (levelNum <= 20) {
            template = this._beginnerLevels[levelNum - 6];
        } else if (levelNum <= 50) {
            template = this._intermediateLevels[levelNum - 21];
        } else if (levelNum <= 60) {
            template = this._advancedLevels[levelNum - 51];
        } else {
            template = this._generateAdvancedLevel(levelNum);
        }
        return this._generateLevel(levelNum, template);
    },

    _tutorialLevels: [
        {
            id: 1,
            name: '初识电路',
            description: '连接电源和灯泡，点亮你的第一盏灯！',
            difficulty: 'TUTORIAL',
            gridCols: 8,
            gridRows: 5,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [15, 10, 5],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'lightbulb', col: 6, row: 2 }
            ],
            hints: [
                { type: 'highlight', col: 1, row: 2, port: 0 },
                { type: 'highlight', col: 6, row: 2, port: 0 }
            ],
            environment: {}
        },
        {
            id: 2,
            name: '绕个弯',
            description: '学会使用弯角导线改变电流方向。',
            difficulty: 'TUTORIAL',
            gridCols: 8,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [18, 12, 8],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 1, orientation: 'vertical' },
                { type: 'lightbulb', col: 6, row: 4 }
            ],
            obstacles: [{ col: 3, row: 2 }, { col: 4, row: 2 }],
            hints: [],
            environment: {}
        },
        {
            id: 3,
            name: '加入电阻',
            description: '电阻可以降低电流，保护元件不被烧毁。',
            difficulty: 'TUTORIAL',
            gridCols: 9,
            gridRows: 5,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [20, 14, 10],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'resistor', col: 4, row: 2, baseResistance: 2 },
                { type: 'lightbulb', col: 7, row: 2 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 4,
            name: '开关控制',
            description: '点击开关可以控制电路通断。',
            difficulty: 'TUTORIAL',
            gridCols: 9,
            gridRows: 5,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [22, 16, 10],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 2 },
                { type: 'lightbulb', col: 7, row: 2 }
            ],
            hints: [{ type: 'click', col: 4, row: 2, action: '点击开关接通电路' }],
            environment: {}
        },
        {
            id: 5,
            name: '双灯并联',
            description: '使用T型导线同时点亮两盏灯泡！',
            difficulty: 'TUTORIAL',
            gridCols: 10,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [25, 18, 12],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'lightbulb', col: 8, row: 1 },
                { type: 'lightbulb', col: 8, row: 4 }
            ],
            hints: [],
            environment: {}
        }
    ],

    _beginnerLevels: [
        {
            id: 6,
            name: '弯道挑战',
            description: '规划导线路径，避开障碍物完成电路连接。',
            difficulty: 'BEGINNER',
            gridCols: 9,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [20, 14, 9],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'lightbulb', col: 7, row: 4 }
            ],
            obstacles: [
                { col: 3, row: 1 }, { col: 3, row: 2 }, { col: 3, row: 3 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 7,
            name: '双开关',
            description: '两个开关都需要接通才能点亮灯泡。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [22, 16, 10],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'switch', col: 3, row: 1 },
                { type: 'switch', col: 5, row: 4 },
                { type: 'lightbulb', col: 8, row: 2 }
            ],
            obstacles: [{ col: 4, row: 2 }, { col: 4, row: 3 }, { col: 6, row: 2 }, { col: 6, row: 3 }],
            hints: [{ type: 'click', col: 3, row: 1, action: '别忘了打开所有开关' }],
            environment: {}
        },
        {
            id: 8,
            name: '电阻迷宫',
            description: '在复杂的障碍物中找到正确的路径。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [25, 18, 12],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 1, orientation: 'vertical' },
                { type: 'resistor', col: 5, row: 3, baseResistance: 2 },
                { type: 'lightbulb', col: 8, row: 5 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 3 }, { col: 3, row: 4 },
                { col: 6, row: 2 }, { col: 6, row: 4 }, { col: 6, row: 5 }, { col: 7, row: 3 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 9,
            name: '二极管入门',
            description: '注意二极管的方向！电流只能单向通过。',
            difficulty: 'BEGINNER',
            gridCols: 9,
            gridRows: 5,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [20, 14, 9],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'diode', col: 4, row: 2, orientation: 'right' },
                { type: 'lightbulb', col: 7, row: 2 }
            ],
            obstacles: [],
            hints: [{ type: 'highlight', col: 4, row: 2, port: 3, action: '电流从左侧进入，右侧流出' }],
            environment: {}
        },
        {
            id: 10,
            name: '双灯串联',
            description: '用串联方式同时点亮两盏灯。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [24, 17, 11],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'lightbulb', col: 5, row: 1 },
                { type: 'lightbulb', col: 5, row: 4 }
            ],
            obstacles: [{ col: 3, row: 2 }, { col: 3, row: 3 }, { col: 7, row: 2 }, { col: 7, row: 3 }],
            hints: [],
            environment: {}
        },
        {
            id: 11,
            name: '反向二极管',
            description: '二极管方向相反，需要规划正确的电流路径。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [22, 15, 10],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'diode', col: 4, row: 1, orientation: 'down' },
                { type: 'lightbulb', col: 8, row: 4 }
            ],
            obstacles: [{ col: 4, row: 3 }, { col: 5, row: 2 }, { col: 6, row: 3 }],
            hints: [],
            environment: {}
        },
        {
            id: 12,
            name: '开关选择',
            description: '选择正确的开关组合来点亮灯泡。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [26, 19, 13],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 1 },
                { type: 'switch', col: 4, row: 5 },
                { type: 'lightbulb', col: 8, row: 1 },
                { type: 'lightbulb', col: 8, row: 5 }
            ],
            obstacles: [{ col: 2, row: 3 }, { col: 5, row: 3 }, { col: 7, row: 3 }],
            hints: [],
            environment: {}
        },
        {
            id: 13,
            name: '电阻组合',
            description: '多个电阻需要合理安排位置。',
            difficulty: 'BEGINNER',
            gridCols: 10,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [28, 20, 14],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'resistor', col: 3, row: 1, baseResistance: 1 },
                { type: 'resistor', col: 6, row: 5, baseResistance: 2 },
                { type: 'lightbulb', col: 8, row: 3 }
            ],
            obstacles: [
                { col: 4, row: 2 }, { col: 4, row: 3 }, { col: 4, row: 4 },
                { col: 5, row: 2 }, { col: 5, row: 4 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 14,
            name: '三路并联',
            description: '三盏灯泡需要同时点亮。',
            difficulty: 'BEGINNER',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [30, 22, 15],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'lightbulb', col: 9, row: 1 },
                { type: 'lightbulb', col: 9, row: 3 },
                { type: 'lightbulb', col: 9, row: 5 }
            ],
            obstacles: [
                { col: 4, row: 1 }, { col: 4, row: 2 }, { col: 4, row: 4 }, { col: 4, row: 5 },
                { col: 7, row: 2 }, { col: 7, row: 4 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 15,
            name: '二极管矩阵',
            description: '多个二极管需要正确的方向。',
            difficulty: 'BEGINNER',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [28, 21, 14],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'diode', col: 3, row: 1, orientation: 'right' },
                { type: 'diode', col: 5, row: 5, orientation: 'up' },
                { type: 'lightbulb', col: 9, row: 3 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 4, row: 2 }, { col: 4, row: 4 },
                { col: 6, row: 2 }, { col: 6, row: 3 }, { col: 6, row: 4 },
                { col: 7, row: 1 }, { col: 7, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 16,
            name: '开关电路',
            description: '开关控制不同的分支电路。',
            difficulty: 'BEGINNER',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [30, 23, 16],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 2 },
                { type: 'switch', col: 4, row: 4 },
                { type: 'resistor', col: 7, row: 1, baseResistance: 2 },
                { type: 'resistor', col: 7, row: 5, baseResistance: 2 },
                { type: 'lightbulb', col: 9, row: 2 },
                { type: 'lightbulb', col: 9, row: 4 }
            ],
            obstacles: [{ col: 5, row: 3 }, { col: 6, row: 3 }, { col: 8, row: 3 }],
            hints: [],
            environment: {}
        },
        {
            id: 17,
            name: '迷宫穿越',
            description: '在复杂迷宫中找到唯一路径。',
            difficulty: 'BEGINNER',
            gridCols: 11,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [32, 24, 17],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 1, orientation: 'vertical' },
                { type: 'switch', col: 5, row: 4 },
                { type: 'diode', col: 8, row: 6, orientation: 'right' },
                { type: 'lightbulb', col: 9, row: 6 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 3, row: 2 }, { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 5 },
                { col: 5, row: 1 }, { col: 5, row: 2 }, { col: 5, row: 5 }, { col: 5, row: 6 },
                { col: 7, row: 1 }, { col: 7, row: 2 }, { col: 7, row: 3 }, { col: 7, row: 4 }, { col: 7, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 18,
            name: '三开关',
            description: '三个开关协同工作。',
            difficulty: 'BEGINNER',
            gridCols: 11,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [35, 26, 18],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'switch', col: 3, row: 1 },
                { type: 'switch', col: 3, row: 4 },
                { type: 'switch', col: 3, row: 6 },
                { type: 'lightbulb', col: 9, row: 1 },
                { type: 'lightbulb', col: 9, row: 4 },
                { type: 'lightbulb', col: 9, row: 6 }
            ],
            obstacles: [
                { col: 5, row: 2 }, { col: 5, row: 3 }, { col: 5, row: 5 }, { col: 5, row: 6 },
                { col: 7, row: 1 }, { col: 7, row: 3 }, { col: 7, row: 4 }, { col: 7, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 19,
            name: '电阻网络',
            description: '多个电阻和二极管组合。',
            difficulty: 'BEGINNER',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [38, 28, 19],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'resistor', col: 4, row: 2, baseResistance: 2 },
                { type: 'resistor', col: 4, row: 5, baseResistance: 3 },
                { type: 'diode', col: 7, row: 3, orientation: 'right' },
                { type: 'diode', col: 7, row: 6, orientation: 'right' },
                { type: 'lightbulb', col: 10, row: 2 },
                { type: 'lightbulb', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 3, row: 4 }, { col: 5, row: 3 }, { col: 5, row: 4 },
                { col: 8, row: 4 }, { col: 9, row: 3 }, { col: 9, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 20,
            name: '初级毕业',
            description: '综合运用所有初级知识，完成最终挑战！',
            difficulty: 'BEGINNER',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [40, 30, 20],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 1 },
                { type: 'switch', col: 4, row: 6 },
                { type: 'resistor', col: 6, row: 4, baseResistance: 2 },
                { type: 'diode', col: 8, row: 2, orientation: 'right' },
                { type: 'diode', col: 8, row: 5, orientation: 'right' },
                { type: 'lightbulb', col: 10, row: 1 },
                { type: 'lightbulb', col: 10, row: 4 },
                { type: 'lightbulb', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 5 }, { col: 3, row: 3 }, { col: 3, row: 4 },
                { col: 5, row: 1 }, { col: 5, row: 6 }, { col: 7, row: 3 }, { col: 7, row: 5 },
                { col: 9, row: 3 }, { col: 9, row: 4 }
            ],
            hints: [],
            environment: {}
        }
    ],

    _intermediateLevels: [
        {
            id: 21,
            name: '旋转电阻',
            description: '点击旋转电阻调整阻值，使电流刚好点亮灯泡。',
            difficulty: 'INTERMEDIATE',
            gridCols: 10,
            gridRows: 6,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [25, 18, 12],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 5, row: 3 },
                { type: 'lightbulb', col: 8, row: 3 }
            ],
            obstacles: [{ col: 3, row: 1 }, { col: 3, row: 5 }, { col: 7, row: 1 }, { col: 7, row: 5 }],
            hints: [{ type: 'click', col: 5, row: 3, action: '点击旋转电阻调整阻值' }],
            environment: {}
        },
        {
            id: 22,
            name: '双旋转电阻',
            description: '两个旋转电阻需要配合调整。',
            difficulty: 'INTERMEDIATE',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [28, 21, 14],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 4, row: 1 },
                { type: 'rotating_resistor', col: 4, row: 5 },
                { type: 'lightbulb', col: 9, row: 1 },
                { type: 'lightbulb', col: 9, row: 5 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 3 }, { col: 2, row: 4 },
                { col: 6, row: 2 }, { col: 6, row: 3 }, { col: 6, row: 4 },
                { col: 8, row: 3 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 23,
            name: '桥梁元件',
            description: '使用桥梁元件允许导线交叉。',
            difficulty: 'INTERMEDIATE',
            gridCols: 10,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [26, 19, 13],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'bridge', col: 5, row: 3 },
                { type: 'lightbulb', col: 8, row: 1 },
                { type: 'lightbulb', col: 8, row: 5 }
            ],
            obstacles: [],
            hints: [{ type: 'highlight', col: 5, row: 3, action: '桥梁可以让导线交叉通过' }],
            environment: {}
        },
        {
            id: 24,
            name: '磁场干扰',
            description: '磁场会干扰电路，需要用磁屏蔽元件保护。',
            difficulty: 'INTERMEDIATE',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [30, 22, 15],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 3 },
                { type: 'resistor', col: 7, row: 3, baseResistance: 2 },
                { type: 'lightbulb', col: 9, row: 3 }
            ],
            obstacles: [{ col: 5, row: 1 }, { col: 5, row: 5 }, { col: 8, row: 1 }, { col: 8, row: 5 }],
            hints: [],
            environment: {
                magneticFields: [{ col: 6, row: 3, radius: 2 }]
            }
        },
        {
            id: 25,
            name: '电机启动',
            description: '启动电机，这是一个新的负载元件。',
            difficulty: 'INTERMEDIATE',
            gridCols: 11,
            gridRows: 7,
            objectives: [
                { type: 'lightAllBulbs', count: 1 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [32, 24, 16],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 2 },
                { type: 'switch', col: 4, row: 4 },
                { type: 'lightbulb', col: 9, row: 1 },
                { type: 'motor', col: 9, row: 5 }
            ],
            obstacles: [{ col: 6, row: 3 }, { col: 7, row: 2 }, { col: 7, row: 4 }],
            hints: [],
            environment: {}
        },
        {
            id: 26,
            name: '温度影响',
            description: '高温区域会改变电阻值，需要冷却系统。',
            difficulty: 'INTERMEDIATE',
            gridCols: 11,
            gridRows: 7,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [30, 23, 15],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 3 },
                { type: 'resistor', col: 7, row: 3, baseResistance: 3 },
                { type: 'lightbulb', col: 9, row: 3 }
            ],
            obstacles: [{ col: 5, row: 1 }, { col: 5, row: 5 }, { col: 8, row: 1 }, { col: 8, row: 5 }],
            hints: [],
            environment: {
                temperatureZones: [{ col: 6, row: 3, radius: 2, temperature: 85 }]
            }
        },
        {
            id: 27,
            name: '复杂桥梁',
            description: '多座桥梁构建复杂电路。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [35, 26, 17],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'bridge', col: 5, row: 2 },
                { type: 'bridge', col: 5, row: 5 },
                { type: 'lightbulb', col: 10, row: 1 },
                { type: 'lightbulb', col: 10, row: 4 },
                { type: 'lightbulb', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 5 },
                { col: 7, row: 3 }, { col: 7, row: 4 }, { col: 7, row: 5 },
                { col: 8, row: 1 }, { col: 8, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 28,
            name: '磁场迷宫',
            description: '在多个磁场中找到安全路径。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [38, 28, 18],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 1, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 3, row: 4 },
                { type: 'magnetic_shield', col: 8, row: 3 },
                { type: 'rotating_resistor', col: 6, row: 6 },
                { type: 'lightbulb', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 4, row: 1 }, { col: 4, row: 2 }, { col: 4, row: 6 },
                { col: 7, row: 1 }, { col: 7, row: 2 }, { col: 7, row: 6 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 5, row: 2, radius: 2 },
                    { col: 9, row: 5, radius: 2 }
                ]
            }
        },
        {
            id: 29,
            name: '温度梯度',
            description: '不同温度区域需要不同的冷却策略。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [36, 27, 18],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 2 },
                { type: 'cooling_system', col: 4, row: 6 },
                { type: 'resistor', col: 8, row: 2, baseResistance: 3 },
                { type: 'resistor', col: 8, row: 6, baseResistance: 3 },
                { type: 'lightbulb', col: 10, row: 2 },
                { type: 'lightbulb', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 },
                { col: 6, row: 4 }, { col: 7, row: 4 }
            ],
            hints: [],
            environment: {
                temperatureZones: [
                    { col: 6, row: 2, radius: 2, temperature: 90 },
                    { col: 6, row: 6, radius: 2, temperature: 80 }
                ]
            }
        },
        {
            id: 30,
            name: '双电机',
            description: '同时点亮灯泡和启动两个电机。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [
                { type: 'lightAllBulbs', count: 1 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [40, 30, 20],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 1 },
                { type: 'switch', col: 4, row: 4 },
                { type: 'switch', col: 4, row: 6 },
                { type: 'lightbulb', col: 10, row: 1 },
                { type: 'motor', col: 10, row: 4 },
                { type: 'motor', col: 10, row: 6 }
            ],
            obstacles: [
                { col: 6, row: 2 }, { col: 6, row: 3 }, { col: 6, row: 5 },
                { col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 31,
            name: '旋转与磁场',
            description: '旋转电阻和磁场的组合挑战。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [42, 31, 21],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 3, row: 2 },
                { type: 'rotating_resistor', col: 3, row: 5 },
                { type: 'magnetic_shield', col: 7, row: 3 },
                { type: 'magnetic_shield', col: 7, row: 6 },
                { type: 'lightbulb', col: 10, row: 2 },
                { type: 'lightbulb', col: 10, row: 5 }
            ],
            obstacles: [
                { col: 4, row: 3 }, { col: 4, row: 4 }, { col: 5, row: 4 },
                { col: 8, row: 4 }, { col: 9, row: 3 }, { col: 9, row: 5 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 5, row: 2, radius: 2 },
                    { col: 9, row: 5, radius: 2 }
                ]
            }
        },
        {
            id: 32,
            name: '桥梁网络',
            description: '复杂的桥梁交叉网络。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 4 }],
            starThresholds: [45, 33, 22],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'bridge', col: 5, row: 2 },
                { type: 'bridge', col: 5, row: 5 },
                { type: 'bridge', col: 9, row: 3 },
                { type: 'bridge', col: 9, row: 6 },
                { type: 'lightbulb', col: 11, row: 1 },
                { type: 'lightbulb', col: 11, row: 3 },
                { type: 'lightbulb', col: 11, row: 5 },
                { type: 'lightbulb', col: 11, row: 7 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 5 },
                { col: 7, row: 1 }, { col: 7, row: 4 }, { col: 7, row: 7 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 33,
            name: '极端温度',
            description: '极高温度下的电路设计。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [{ type: 'lightAllBulbs', count: 1 }],
            starThresholds: [48, 35, 23],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 2 },
                { type: 'cooling_system', col: 4, row: 6 },
                { type: 'cooling_system', col: 10, row: 4 },
                { type: 'resistor', col: 7, row: 4, baseResistance: 4 },
                { type: 'lightbulb', col: 11, row: 4 }
            ],
            obstacles: [
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 },
                { col: 8, row: 2 }, { col: 8, row: 6 }, { col: 9, row: 3 }, { col: 9, row: 5 }
            ],
            hints: [],
            environment: {
                temperatureZones: [
                    { col: 7, row: 4, radius: 3, temperature: 95 }
                ]
            }
        },
        {
            id: 34,
            name: '磁场与温度',
            description: '同时面对磁场和温度的双重挑战。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [
                { type: 'lightAllBulbs', count: 2 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [50, 37, 25],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'cooling_system', col: 4, row: 6 },
                { type: 'rotating_resistor', col: 8, row: 4 },
                { type: 'lightbulb', col: 11, row: 2 },
                { type: 'motor', col: 11, row: 4 },
                { type: 'lightbulb', col: 11, row: 6 }
            ],
            obstacles: [
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 },
                { col: 6, row: 4 },
                { col: 9, row: 2 }, { col: 9, row: 3 }, { col: 9, row: 5 }, { col: 9, row: 6 }
            ],
            hints: [],
            environment: {
                magneticFields: [{ col: 6, row: 2, radius: 2 }],
                temperatureZones: [{ col: 6, row: 6, radius: 2, temperature: 85 }]
            }
        },
        {
            id: 35,
            name: '步数限制',
            description: '在限定步数内完成电路连接。',
            difficulty: 'INTERMEDIATE',
            gridCols: 12,
            gridRows: 8,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [30, 24, 18],
            timeLimit: 0,
            stepLimit: 30,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 6, row: 2 },
                { type: 'rotating_resistor', col: 6, row: 5 },
                { type: 'lightbulb', col: 10, row: 2 },
                { type: 'lightbulb', col: 10, row: 5 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 5 },
                { col: 8, row: 3 }, { col: 8, row: 4 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 36,
            name: '多开关控制',
            description: '多个开关控制多条电路。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [52, 39, 26],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 1 },
                { type: 'switch', col: 4, row: 4 },
                { type: 'switch', col: 4, row: 7 },
                { type: 'diode', col: 8, row: 2, orientation: 'right' },
                { type: 'diode', col: 8, row: 6, orientation: 'right' },
                { type: 'lightbulb', col: 11, row: 1 },
                { type: 'lightbulb', col: 11, row: 4 },
                { type: 'lightbulb', col: 11, row: 7 },
                { type: 'motor', col: 11, row: 4 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 3 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 5, row: 2 }, { col: 5, row: 3 }, { col: 5, row: 5 }, { col: 5, row: 6 },
                { col: 9, row: 4 }, { col: 10, row: 4 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 37,
            name: '磁屏蔽网络',
            description: '多个磁屏蔽元件构建安全网络。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [55, 41, 27],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 1 },
                { type: 'magnetic_shield', col: 4, row: 4 },
                { type: 'magnetic_shield', col: 4, row: 7 },
                { type: 'bridge', col: 8, row: 3 },
                { type: 'bridge', col: 8, row: 6 },
                { type: 'lightbulb', col: 11, row: 1 },
                { type: 'lightbulb', col: 11, row: 4 },
                { type: 'lightbulb', col: 11, row: 7 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 3 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 5, row: 2 }, { col: 5, row: 5 }, { col: 6, row: 4 },
                { col: 9, row: 2 }, { col: 9, row: 5 }, { col: 10, row: 4 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 6, row: 1, radius: 2 },
                    { col: 6, row: 4, radius: 2 },
                    { col: 6, row: 7, radius: 2 }
                ]
            }
        },
        {
            id: 38,
            name: '冷却链',
            description: '多个冷却系统串联工作。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [53, 40, 27],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 2 },
                { type: 'cooling_system', col: 7, row: 4 },
                { type: 'cooling_system', col: 4, row: 6 },
                { type: 'resistor', col: 10, row: 2, baseResistance: 4 },
                { type: 'resistor', col: 10, row: 6, baseResistance: 4 },
                { type: 'lightbulb', col: 11, row: 2 },
                { type: 'lightbulb', col: 11, row: 6 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 5 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 5 },
                { col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 5 }, { col: 8, row: 6 }
            ],
            hints: [],
            environment: {
                temperatureZones: [
                    { col: 6, row: 2, radius: 3, temperature: 90 },
                    { col: 6, row: 6, radius: 3, temperature: 90 }
                ]
            }
        },
        {
            id: 39,
            name: '二极管桥',
            description: '二极管和桥梁的组合。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 9,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [58, 43, 29],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'diode', col: 5, row: 1, orientation: 'right' },
                { type: 'diode', col: 5, row: 7, orientation: 'right' },
                { type: 'bridge', col: 9, row: 3 },
                { type: 'bridge', col: 9, row: 6 },
                { type: 'lightbulb', col: 12, row: 1 },
                { type: 'motor', col: 12, row: 4 },
                { type: 'lightbulb', col: 12, row: 7 },
                { type: 'motor', col: 12, row: 4 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 3 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 6, row: 2 }, { col: 6, row: 4 }, { col: 6, row: 5 },
                { col: 10, row: 1 }, { col: 10, row: 4 }, { col: 10, row: 7 },
                { col: 11, row: 2 }, { col: 11, row: 3 }, { col: 11, row: 5 }, { col: 11, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 40,
            name: '复合环境',
            description: '磁场、温度、旋转电阻的综合挑战。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 2 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [60, 45, 30],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'cooling_system', col: 4, row: 7 },
                { type: 'rotating_resistor', col: 8, row: 4 },
                { type: 'rotating_resistor', col: 8, row: 6 },
                { type: 'lightbulb', col: 12, row: 2 },
                { type: 'motor', col: 12, row: 5 },
                { type: 'lightbulb', col: 12, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 9, row: 2 }, { col: 9, row: 3 }, { col: 9, row: 7 }, { col: 9, row: 8 },
                { col: 10, row: 4 }, { col: 10, row: 5 }, { col: 11, row: 4 }, { col: 11, row: 6 }
            ],
            hints: [],
            environment: {
                magneticFields: [{ col: 6, row: 2, radius: 2 }],
                temperatureZones: [{ col: 6, row: 7, radius: 2, temperature: 85 }]
            }
        },
        {
            id: 41,
            name: '严格步数',
            description: '步数限制更加严格，需要最优路径。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [{ type: 'lightAllBulbs', count: 3 }],
            starThresholds: [35, 28, 22],
            timeLimit: 0,
            stepLimit: 35,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'bridge', col: 6, row: 4 },
                { type: 'lightbulb', col: 11, row: 1 },
                { type: 'lightbulb', col: 11, row: 4 },
                { type: 'lightbulb', col: 11, row: 7 }
            ],
            obstacles: [
                { col: 3, row: 2 }, { col: 3, row: 3 }, { col: 3, row: 5 }, { col: 3, row: 6 },
                { col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 5 }, { col: 8, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 42,
            name: '双电源',
            description: '两个电源协同工作。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 9,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [62, 47, 31],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'battery', col: 1, row: 6, orientation: 'vertical' },
                { type: 'switch', col: 5, row: 4 },
                { type: 'rotating_resistor', col: 9, row: 2 },
                { type: 'rotating_resistor', col: 9, row: 6 },
                { type: 'lightbulb', col: 12, row: 1 },
                { type: 'lightbulb', col: 12, row: 4 },
                { type: 'lightbulb', col: 12, row: 7 },
                { type: 'motor', col: 12, row: 2 },
                { type: 'motor', col: 12, row: 6 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 5 },
                { col: 6, row: 1 }, { col: 6, row: 2 }, { col: 6, row: 6 }, { col: 6, row: 7 },
                { col: 10, row: 3 }, { col: 10, row: 4 }, { col: 10, row: 5 },
                { col: 11, row: 4 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 43,
            name: '磁场矩阵',
            description: '密集磁场区域需要精确规划。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 10,
            objectives: [{ type: 'lightAllBulbs', count: 2 }],
            starThresholds: [65, 48, 32],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'magnetic_shield', col: 4, row: 7 },
                { type: 'magnetic_shield', col: 10, row: 4 },
                { type: 'lightbulb', col: 12, row: 2 },
                { type: 'lightbulb', col: 12, row: 7 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 6 },
                { col: 7, row: 1 }, { col: 7, row: 4 }, { col: 7, row: 8 },
                { col: 8, row: 5 }, { col: 11, row: 4 }, { col: 11, row: 5 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 6, row: 3, radius: 2 },
                    { col: 6, row: 7, radius: 2 },
                    { col: 9, row: 5, radius: 2 }
                ]
            }
        },
        {
            id: 44,
            name: '温度迷宫',
            description: '高温迷宫中寻找冷却路径。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 2 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [63, 47, 32],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 2 },
                { type: 'cooling_system', col: 7, row: 5 },
                { type: 'cooling_system', col: 4, row: 7 },
                { type: 'resistor', col: 10, row: 2, baseResistance: 4 },
                { type: 'resistor', col: 10, row: 7, baseResistance: 4 },
                { type: 'lightbulb', col: 12, row: 2 },
                { type: 'motor', col: 12, row: 5 },
                { type: 'lightbulb', col: 12, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 7 }, { col: 8, row: 8 },
                { col: 9, row: 4 }, { col: 9, row: 5 }, { col: 11, row: 4 }, { col: 11, row: 6 }
            ],
            hints: [],
            environment: {
                temperatureZones: [
                    { col: 6, row: 2, radius: 3, temperature: 95 },
                    { col: 6, row: 8, radius: 3, temperature: 90 }
                ]
            }
        },
        {
            id: 45,
            name: '极限步数',
            description: '在极有限的步数内完成挑战。',
            difficulty: 'INTERMEDIATE',
            gridCols: 13,
            gridRows: 9,
            objectives: [{ type: 'lightAllBulbs', count: 4 }],
            starThresholds: [40, 32, 25],
            timeLimit: 0,
            stepLimit: 40,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 4, orientation: 'vertical' },
                { type: 'bridge', col: 6, row: 2 },
                { type: 'bridge', col: 6, row: 6 },
                { type: 'lightbulb', col: 11, row: 1 },
                { type: 'lightbulb', col: 11, row: 3 },
                { type: 'lightbulb', col: 11, row: 5 },
                { type: 'lightbulb', col: 11, row: 7 }
            ],
            obstacles: [
                { col: 3, row: 2 }, { col: 3, row: 3 }, { col: 3, row: 5 }, { col: 3, row: 6 },
                { col: 8, row: 2 }, { col: 8, row: 4 }, { col: 8, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 46,
            name: '双环境挑战',
            description: '同时面对多个磁场和温度区域。',
            difficulty: 'INTERMEDIATE',
            gridCols: 15,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [68, 51, 34],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'magnetic_shield', col: 4, row: 8 },
                { type: 'cooling_system', col: 10, row: 4 },
                { type: 'cooling_system', col: 10, row: 6 },
                { type: 'rotating_resistor', col: 7, row: 5 },
                { type: 'lightbulb', col: 13, row: 2 },
                { type: 'motor', col: 13, row: 4 },
                { type: 'lightbulb', col: 13, row: 5 },
                { type: 'motor', col: 13, row: 6 },
                { type: 'lightbulb', col: 13, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 8, row: 2 }, { col: 8, row: 3 }, { col: 8, row: 7 }, { col: 8, row: 8 },
                { col: 11, row: 3 }, { col: 11, row: 5 }, { col: 11, row: 7 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 6, row: 2, radius: 2 },
                    { col: 6, row: 8, radius: 2 }
                ],
                temperatureZones: [
                    { col: 12, row: 4, radius: 2, temperature: 85 },
                    { col: 12, row: 6, radius: 2, temperature: 85 }
                ]
            }
        },
        {
            id: 47,
            name: '复杂二极管',
            description: '多个不同方向的二极管。',
            difficulty: 'INTERMEDIATE',
            gridCols: 14,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [70, 52, 35],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'diode', col: 4, row: 1, orientation: 'right' },
                { type: 'diode', col: 4, row: 4, orientation: 'down' },
                { type: 'diode', col: 4, row: 6, orientation: 'up' },
                { type: 'diode', col: 4, row: 8, orientation: 'right' },
                { type: 'bridge', col: 8, row: 4 },
                { type: 'bridge', col: 8, row: 6 },
                { type: 'lightbulb', col: 12, row: 1 },
                { type: 'lightbulb', col: 12, row: 4 },
                { type: 'motor', col: 12, row: 5 },
                { type: 'lightbulb', col: 12, row: 6 },
                { type: 'lightbulb', col: 12, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 2 }, { col: 2, row: 3 }, { col: 2, row: 5 }, { col: 2, row: 7 },
                { col: 5, row: 2 }, { col: 5, row: 3 }, { col: 5, row: 5 }, { col: 5, row: 7 },
                { col: 9, row: 1 }, { col: 9, row: 3 }, { col: 9, row: 5 }, { col: 9, row: 7 }, { col: 9, row: 8 },
                { col: 10, row: 2 }, { col: 10, row: 4 }, { col: 10, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 48,
            name: '旋转电阻网络',
            description: '多个旋转电阻需要精确调整。',
            difficulty: 'INTERMEDIATE',
            gridCols: 15,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [72, 54, 36],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 4, row: 2 },
                { type: 'rotating_resistor', col: 4, row: 5 },
                { type: 'rotating_resistor', col: 4, row: 8 },
                { type: 'rotating_resistor', col: 10, row: 3 },
                { type: 'rotating_resistor', col: 10, row: 7 },
                { type: 'lightbulb', col: 13, row: 2 },
                { type: 'motor', col: 13, row: 4 },
                { type: 'lightbulb', col: 13, row: 5 },
                { type: 'motor', col: 13, row: 6 },
                { type: 'lightbulb', col: 13, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 7, row: 1 }, { col: 7, row: 5 }, { col: 7, row: 9 },
                { col: 11, row: 2 }, { col: 11, row: 4 }, { col: 11, row: 6 }, { col: 11, row: 8 },
                { col: 12, row: 3 }, { col: 12, row: 5 }, { col: 12, row: 7 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 49,
            name: '超级复合',
            description: '所有中级元件的综合挑战。',
            difficulty: 'INTERMEDIATE',
            gridCols: 15,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [75, 56, 38],
            timeLimit: 0,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'switch', col: 3, row: 3 },
                { type: 'switch', col: 3, row: 7 },
                { type: 'magnetic_shield', col: 6, row: 2 },
                { type: 'cooling_system', col: 6, row: 8 },
                { type: 'rotating_resistor', col: 9, row: 5 },
                { type: 'bridge', col: 12, row: 3 },
                { type: 'bridge', col: 12, row: 7 },
                { type: 'diode', col: 10, row: 2, orientation: 'right' },
                { type: 'diode', col: 10, row: 8, orientation: 'right' },
                { type: 'lightbulb', col: 13, row: 1 },
                { type: 'lightbulb', col: 13, row: 4 },
                { type: 'motor', col: 13, row: 5 },
                { type: 'motor', col: 13, row: 6 },
                { type: 'lightbulb', col: 13, row: 9 }
            ],
            obstacles: [
                { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 4, row: 1 }, { col: 4, row: 4 }, { col: 4, row: 6 }, { col: 4, row: 9 },
                { col: 7, row: 4 }, { col: 7, row: 5 }, { col: 7, row: 6 },
                { col: 10, row: 4 }, { col: 10, row: 6 },
                { col: 11, row: 5 }
            ],
            hints: [],
            environment: {
                magneticFields: [{ col: 8, row: 2, radius: 2 }],
                temperatureZones: [{ col: 8, row: 8, radius: 2, temperature: 85 }]
            }
        },
        {
            id: 50,
            name: '中级毕业',
            description: '中级关卡最终挑战，展示你的电路设计能力！',
            difficulty: 'INTERMEDIATE',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 5 },
                { type: 'powerAllMotors', count: 3 }
            ],
            starThresholds: [80, 60, 40],
            timeLimit: 0,
            stepLimit: 50,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'battery', col: 1, row: 7, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 5 },
                { type: 'magnetic_shield', col: 7, row: 2 },
                { type: 'magnetic_shield', col: 7, row: 8 },
                { type: 'cooling_system', col: 10, row: 5 },
                { type: 'rotating_resistor', col: 13, row: 3 },
                { type: 'rotating_resistor', col: 13, row: 7 },
                { type: 'bridge', col: 10, row: 2 },
                { type: 'bridge', col: 10, row: 8 },
                { type: 'diode', col: 8, row: 5, orientation: 'right' },
                { type: 'lightbulb', col: 14, row: 1 },
                { type: 'lightbulb', col: 14, row: 3 },
                { type: 'motor', col: 14, row: 4 },
                { type: 'lightbulb', col: 14, row: 5 },
                { type: 'motor', col: 14, row: 6 },
                { type: 'lightbulb', col: 14, row: 7 },
                { type: 'motor', col: 14, row: 9 }
            ],
            obstacles: [
                { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 5, row: 1 }, { col: 5, row: 2 }, { col: 5, row: 8 }, { col: 5, row: 9 },
                { col: 8, row: 3 }, { col: 8, row: 4 }, { col: 8, row: 6 }, { col: 8, row: 7 },
                { col: 11, row: 3 }, { col: 11, row: 4 }, { col: 11, row: 6 }, { col: 11, row: 7 },
                { col: 12, row: 5 }, { col: 13, row: 5 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 9, row: 2, radius: 2 },
                    { col: 9, row: 8, radius: 2 }
                ],
                temperatureZones: [
                    { col: 12, row: 3, radius: 2, temperature: 85 },
                    { col: 12, row: 7, radius: 2, temperature: 85 }
                ]
            }
        }
    ],

    _advancedLevels: [
        {
            id: 51,
            name: '三电源协同',
            description: '三个电源协同供电，规划复杂电路。',
            difficulty: 'ADVANCED',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [60, 45, 30],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 2, orientation: 'vertical' },
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'battery', col: 1, row: 8, orientation: 'vertical' },
                { type: 'switch', col: 5, row: 5 },
                { type: 'bridge', col: 9, row: 3 },
                { type: 'bridge', col: 9, row: 7 },
                { type: 'lightbulb', col: 14, row: 1 },
                { type: 'lightbulb', col: 14, row: 4 },
                { type: 'motor', col: 14, row: 5 },
                { type: 'motor', col: 14, row: 6 },
                { type: 'lightbulb', col: 14, row: 7 },
                { type: 'lightbulb', col: 14, row: 9 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 6 }, { col: 3, row: 7 },
                { col: 6, row: 2 }, { col: 6, row: 3 }, { col: 6, row: 7 }, { col: 6, row: 8 },
                { col: 10, row: 5 }, { col: 11, row: 3 }, { col: 11, row: 7 }, { col: 12, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 52,
            name: '多桥十字路',
            description: '多座桥梁构建复杂的交叉电路。',
            difficulty: 'ADVANCED',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 5 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [65, 48, 32],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'bridge', col: 4, row: 3 },
                { type: 'bridge', col: 4, row: 7 },
                { type: 'bridge', col: 9, row: 5 },
                { type: 'bridge', col: 12, row: 3 },
                { type: 'bridge', col: 12, row: 7 },
                { type: 'lightbulb', col: 14, row: 1 },
                { type: 'lightbulb', col: 14, row: 3 },
                { type: 'motor', col: 14, row: 5 },
                { type: 'lightbulb', col: 14, row: 7 },
                { type: 'lightbulb', col: 14, row: 9 }
            ],
            obstacles: [
                { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 6 },
                { col: 6, row: 1 }, { col: 6, row: 4 }, { col: 6, row: 6 }, { col: 6, row: 9 },
                { col: 10, row: 2 }, { col: 10, row: 3 }, { col: 10, row: 7 }, { col: 10, row: 8 },
                { col: 13, row: 4 }, { col: 13, row: 5 }, { col: 13, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 53,
            name: '极端环境',
            description: '磁场和高温同时出现的极端挑战。',
            difficulty: 'ADVANCED',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [68, 51, 34],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'magnetic_shield', col: 4, row: 8 },
                { type: 'cooling_system', col: 8, row: 3 },
                { type: 'cooling_system', col: 8, row: 7 },
                { type: 'rotating_resistor', col: 11, row: 5 },
                { type: 'lightbulb', col: 14, row: 2 },
                { type: 'motor', col: 14, row: 4 },
                { type: 'lightbulb', col: 14, row: 5 },
                { type: 'motor', col: 14, row: 6 },
                { type: 'lightbulb', col: 14, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 4 }, { col: 5, row: 5 }, { col: 5, row: 6 },
                { col: 9, row: 2 }, { col: 9, row: 4 }, { col: 9, row: 6 }, { col: 9, row: 8 },
                { col: 12, row: 3 }, { col: 12, row: 4 }, { col: 12, row: 6 }, { col: 12, row: 7 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 6, row: 2, radius: 2 },
                    { col: 6, row: 8, radius: 2 }
                ],
                temperatureZones: [
                    { col: 10, row: 3, radius: 2, temperature: 90 },
                    { col: 10, row: 7, radius: 2, temperature: 90 }
                ]
            }
        },
        {
            id: 54,
            name: '限时挑战',
            description: '在有限时间内完成复杂电路！',
            difficulty: 'ADVANCED',
            gridCols: 15,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [55, 42, 28],
            timeLimit: 120,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 2 },
                { type: 'switch', col: 4, row: 7 },
                { type: 'rotating_resistor', col: 8, row: 5 },
                { type: 'lightbulb', col: 13, row: 1 },
                { type: 'lightbulb', col: 13, row: 3 },
                { type: 'motor', col: 13, row: 5 },
                { type: 'motor', col: 13, row: 6 },
                { type: 'lightbulb', col: 13, row: 8 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 9, row: 2 }, { col: 9, row: 3 }, { col: 9, row: 7 }, { col: 9, row: 8 },
                { col: 11, row: 4 }, { col: 11, row: 5 }, { col: 11, row: 6 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 55,
            name: '步数极限',
            description: '极严格的步数限制，需要最优路径。',
            difficulty: 'ADVANCED',
            gridCols: 14,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [40, 32, 24],
            timeLimit: 0,
            stepLimit: 30,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'bridge', col: 7, row: 5 },
                { type: 'lightbulb', col: 12, row: 2 },
                { type: 'lightbulb', col: 12, row: 5 },
                { type: 'motor', col: 12, row: 7 },
                { type: 'lightbulb', col: 12, row: 8 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 6 }, { col: 3, row: 7 },
                { col: 9, row: 3 }, { col: 9, row: 4 }, { col: 9, row: 6 }, { col: 9, row: 7 },
                { col: 10, row: 5 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 56,
            name: '磁场风暴',
            description: '密集磁场覆盖大部分区域。',
            difficulty: 'ADVANCED',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [70, 52, 35],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'magnetic_shield', col: 4, row: 2 },
                { type: 'magnetic_shield', col: 4, row: 5 },
                { type: 'magnetic_shield', col: 4, row: 8 },
                { type: 'magnetic_shield', col: 11, row: 3 },
                { type: 'magnetic_shield', col: 11, row: 7 },
                { type: 'lightbulb', col: 14, row: 2 },
                { type: 'motor', col: 14, row: 4 },
                { type: 'lightbulb', col: 14, row: 6 },
                { type: 'motor', col: 14, row: 8 },
                { type: 'lightbulb', col: 14, row: 9 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 7 },
                { col: 8, row: 1 }, { col: 8, row: 5 }, { col: 8, row: 9 },
                { col: 12, row: 4 }, { col: 12, row: 5 }, { col: 12, row: 6 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 6, row: 2, radius: 2 },
                    { col: 6, row: 5, radius: 2 },
                    { col: 6, row: 8, radius: 2 },
                    { col: 9, row: 3, radius: 2 },
                    { col: 9, row: 7, radius: 2 }
                ]
            }
        },
        {
            id: 57,
            name: '高温炼狱',
            description: '极高温度需要多个冷却系统。',
            difficulty: 'ADVANCED',
            gridCols: 16,
            gridRows: 11,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 1 }
            ],
            starThresholds: [72, 54, 36],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'cooling_system', col: 4, row: 2 },
                { type: 'cooling_system', col: 4, row: 5 },
                { type: 'cooling_system', col: 4, row: 8 },
                { type: 'cooling_system', col: 11, row: 3 },
                { type: 'cooling_system', col: 11, row: 7 },
                { type: 'resistor', col: 8, row: 5, baseResistance: 5 },
                { type: 'lightbulb', col: 14, row: 1 },
                { type: 'lightbulb', col: 14, row: 4 },
                { type: 'motor', col: 14, row: 5 },
                { type: 'lightbulb', col: 14, row: 7 },
                { type: 'lightbulb', col: 14, row: 9 }
            ],
            obstacles: [
                { col: 2, row: 3 }, { col: 2, row: 4 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 5, row: 3 }, { col: 5, row: 4 }, { col: 5, row: 6 }, { col: 5, row: 7 },
                { col: 9, row: 2 }, { col: 9, row: 3 }, { col: 9, row: 7 }, { col: 9, row: 8 },
                { col: 12, row: 4 }, { col: 12, row: 5 }, { col: 12, row: 6 }
            ],
            hints: [],
            environment: {
                temperatureZones: [
                    { col: 7, row: 3, radius: 3, temperature: 100 },
                    { col: 7, row: 7, radius: 3, temperature: 95 },
                    { col: 13, row: 3, radius: 2, temperature: 90 }
                ]
            }
        },
        {
            id: 58,
            name: '双限时',
            description: '同时有限时和步数限制。',
            difficulty: 'ADVANCED',
            gridCols: 15,
            gridRows: 10,
            objectives: [
                { type: 'lightAllBulbs', count: 3 },
                { type: 'powerAllMotors', count: 2 }
            ],
            starThresholds: [45, 36, 27],
            timeLimit: 90,
            stepLimit: 25,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 5, orientation: 'vertical' },
                { type: 'rotating_resistor', col: 5, row: 5 },
                { type: 'bridge', col: 9, row: 5 },
                { type: 'lightbulb', col: 13, row: 2 },
                { type: 'motor', col: 13, row: 4 },
                { type: 'lightbulb', col: 13, row: 5 },
                { type: 'motor', col: 13, row: 6 },
                { type: 'lightbulb', col: 13, row: 8 }
            ],
            obstacles: [
                { col: 3, row: 3 }, { col: 3, row: 4 }, { col: 3, row: 6 }, { col: 3, row: 7 },
                { col: 7, row: 2 }, { col: 7, row: 3 }, { col: 7, row: 7 }, { col: 7, row: 8 },
                { col: 11, row: 3 }, { col: 11, row: 4 }, { col: 11, row: 6 }, { col: 11, row: 7 }
            ],
            hints: [],
            environment: {}
        },
        {
            id: 59,
            name: '全元件挑战',
            description: '使用所有类型的元件完成电路。',
            difficulty: 'ADVANCED',
            gridCols: 17,
            gridRows: 12,
            objectives: [
                { type: 'lightAllBulbs', count: 4 },
                { type: 'powerAllMotors', count: 3 }
            ],
            starThresholds: [80, 60, 40],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 6, orientation: 'vertical' },
                { type: 'switch', col: 4, row: 3 },
                { type: 'switch', col: 4, row: 8 },
                { type: 'diode', col: 7, row: 2, orientation: 'right' },
                { type: 'diode', col: 7, row: 10, orientation: 'right' },
                { type: 'rotating_resistor', col: 10, row: 4 },
                { type: 'rotating_resistor', col: 10, row: 8 },
                { type: 'bridge', col: 13, row: 3 },
                { type: 'bridge', col: 13, row: 9 },
                { type: 'magnetic_shield', col: 6, row: 6 },
                { type: 'cooling_system', col: 12, row: 6 },
                { type: 'resistor', col: 9, row: 6, baseResistance: 3 },
                { type: 'lightbulb', col: 15, row: 1 },
                { type: 'lightbulb', col: 15, row: 4 },
                { type: 'motor', col: 15, row: 5 },
                { type: 'lightbulb', col: 15, row: 6 },
                { type: 'motor', col: 15, row: 7 },
                { type: 'motor', col: 15, row: 8 },
                { type: 'lightbulb', col: 15, row: 10 }
            ],
            obstacles: [
                { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 7 }, { col: 2, row: 8 },
                { col: 5, row: 4 }, { col: 5, row: 5 }, { col: 5, row: 7 }, { col: 5, row: 8 },
                { col: 8, row: 3 }, { col: 8, row: 4 }, { col: 8, row: 8 }, { col: 8, row: 9 },
                { col: 11, row: 5 }, { col: 11, row: 7 },
                { col: 14, row: 2 }, { col: 14, row: 5 }, { col: 14, row: 7 }, { col: 14, row: 9 }
            ],
            hints: [],
            environment: {
                magneticFields: [{ col: 8, row: 6, radius: 2 }],
                temperatureZones: [{ col: 11, row: 6, radius: 2, temperature: 85 }]
            }
        },
        {
            id: 60,
            name: '大师之路',
            description: '通过此关，证明你的实力！',
            difficulty: 'ADVANCED',
            gridCols: 18,
            gridRows: 12,
            objectives: [
                { type: 'lightAllBulbs', count: 5 },
                { type: 'powerAllMotors', count: 3 }
            ],
            starThresholds: [85, 64, 42],
            timeLimit: 180,
            stepLimit: 0,
            availableComponents: ['wire'],
            fixedComponents: [
                { type: 'battery', col: 1, row: 3, orientation: 'vertical' },
                { type: 'battery', col: 1, row: 8, orientation: 'vertical' },
                { type: 'switch', col: 5, row: 5 },
                { type: 'switch', col: 5, row: 7 },
                { type: 'diode', col: 8, row: 2, orientation: 'right' },
                { type: 'diode', col: 8, row: 10, orientation: 'right' },
                { type: 'magnetic_shield', col: 10, row: 4 },
                { type: 'magnetic_shield', col: 10, row: 8 },
                { type: 'cooling_system', col: 12, row: 4 },
                { type: 'cooling_system', col: 12, row: 8 },
                { type: 'rotating_resistor', col: 14, row: 3 },
                { type: 'rotating_resistor', col: 14, row: 9 },
                { type: 'bridge', col: 11, row: 6 },
                { type: 'lightbulb', col: 16, row: 1 },
                { type: 'lightbulb', col: 16, row: 3 },
                { type: 'motor', col: 16, row: 4 },
                { type: 'lightbulb', col: 16, row: 6 },
                { type: 'motor', col: 16, row: 7 },
                { type: 'motor', col: 16, row: 8 },
                { type: 'lightbulb', col: 16, row: 10 }
            ],
            obstacles: [
                { col: 2, row: 4 }, { col: 2, row: 5 }, { col: 2, row: 6 }, { col: 2, row: 7 },
                { col: 6, row: 2 }, { col: 6, row: 3 }, { col: 6, row: 9 }, { col: 6, row: 10 },
                { col: 9, row: 4 }, { col: 9, row: 5 }, { col: 9, row: 7 }, { col: 9, row: 8 },
                { col: 13, row: 5 }, { col: 13, row: 6 }, { col: 13, row: 7 },
                { col: 15, row: 2 }, { col: 15, row: 5 }, { col: 15, row: 9 }
            ],
            hints: [],
            environment: {
                magneticFields: [
                    { col: 7, row: 4, radius: 2 },
                    { col: 7, row: 8, radius: 2 }
                ],
                temperatureZones: [
                    { col: 13, row: 4, radius: 2, temperature: 90 },
                    { col: 13, row: 8, radius: 2, temperature: 90 }
                ]
            }
        }
    ],

    _advancedNames: [
        '电路风暴', '暗夜回路', '极限突破', '电流之舞', '量子纠缠',
        '深层迷宫', '核心过载', '回路共振', '电磁脉冲', '终极试炼',
        '熔岩电路', '冰封路径', '星火燎原', '暗流涌动', '雷霆万钧',
        '极光电路', '深渊挑战', '龙卷风暴', '天际回路', '虚空电路',
        '烈焰回路', '寒冰陷阱', '闪电链', '磁暴核心', '灼热通道',
        '冰川之桥', '雷鸣电路', '风暴之眼', '极寒之境', '火山电路',
        '海啸电路', '地震回路', '飓风挑战', '暴雪迷踪', '流星电路',
        '日蚀电路', '月晕回路', '银河挑战', '黑洞电路', '超新星'
    ],

    _advancedDescriptions: [
        '在极端条件下完成电路连接！',
        '精确规划每一步，挑战你的极限！',
        '多重限制下的终极电路设计！',
        '环境干扰与元件限制的完美结合！',
        '限时模式考验你的反应速度！',
        '步数限制要求最优路径！',
        '密集障碍中寻找唯一出路！',
        '多目标同步达成的精密设计！',
        '复杂环境下的冷静决策！',
        '集大成的终极电路挑战！'
    ],

    _generateAdvancedLevel: function (levelNum) {
        var offset = levelNum - 61;
        var nameIdx = offset % this._advancedNames.length;
        var descIdx = offset % this._advancedDescriptions.length;
        var seed = levelNum * 7 + 13;

        var cols = 14 + (offset % 5);
        var rows = 10 + (offset % 4);
        var midRow = Math.floor(rows / 2);

        var bulbs = 3 + Math.floor(offset / 8);
        var motors = 1 + Math.floor(offset / 12);
        var numBatteries = 1 + Math.floor(offset / 15);
        var numSwitches = 1 + Math.floor(offset / 10);
        var hasDiode = offset % 3 === 0 || offset > 15;
        var hasRotating = offset % 2 === 0 || offset > 10;
        var hasBridge = offset % 3 === 1 || offset > 12;
        var hasMagnetic = offset % 4 < 2 || offset > 8;
        var hasTemperature = offset % 4 >= 2 || offset > 14;
        var hasObstacles = true;

        var timeLimit = offset >= 25 ? 90 : (offset >= 15 ? 120 : 180);
        var stepLimit = offset >= 20 ? (25 + Math.floor((40 - offset) / 3)) : 0;

        var comps = [];
        for (var b = 0; b < numBatteries; b++) {
            var bRow = midRow - Math.floor(numBatteries / 2) + b;
            if (bRow < 1) bRow = 1;
            if (bRow >= rows - 1) bRow = rows - 2;
            comps.push({ type: 'battery', col: 1, row: bRow, orientation: 'vertical' });
        }

        for (var i = 0; i < bulbs; i++) {
            var lCol = cols - 2;
            var lRow = 1 + Math.floor(i * (rows - 2) / Math.max(1, bulbs));
            if (lRow >= rows - 1) lRow = rows - 2;
            comps.push({ type: 'lightbulb', col: lCol, row: lRow });
        }

        for (var m = 0; m < motors; m++) {
            var mCol = cols - 3;
            var mRow = 2 + Math.floor(m * (rows - 4) / Math.max(1, motors));
            if (mRow >= rows - 2) mRow = rows - 3;
            comps.push({ type: 'motor', col: mCol, row: mRow });
        }

        for (var s = 0; s < numSwitches; s++) {
            var sCol = 3 + s * 2;
            if (sCol >= cols - 5) sCol = cols - 5;
            comps.push({ type: 'switch', col: sCol, row: midRow });
        }

        if (hasDiode) {
            var dirs = ['right', 'down', 'left', 'up'];
            comps.push({ type: 'diode', col: 4 + (seed % 3), row: 1 + (seed % (rows - 2)), orientation: dirs[offset % 4] });
        }

        if (hasRotating) {
            comps.push({ type: 'rotating_resistor', col: Math.floor(cols / 2), row: Math.floor(rows / 3) });
            if (offset > 10) {
                comps.push({ type: 'rotating_resistor', col: Math.floor(cols / 2), row: Math.floor(rows * 2 / 3) });
            }
        }

        if (hasBridge) {
            comps.push({ type: 'bridge', col: Math.floor(cols * 0.6), row: Math.floor(rows / 3) });
            if (offset > 12) {
                comps.push({ type: 'bridge', col: Math.floor(cols * 0.6), row: Math.floor(rows * 2 / 3) });
            }
        }

        if (hasMagnetic) {
            comps.push({ type: 'magnetic_shield', col: Math.floor(cols / 3), row: Math.floor(rows / 3) });
            if (offset > 15) {
                comps.push({ type: 'magnetic_shield', col: Math.floor(cols / 3), row: Math.floor(rows * 2 / 3) });
            }
        }

        if (hasTemperature) {
            comps.push({ type: 'cooling_system', col: Math.floor(cols * 0.7), row: Math.floor(rows / 3) });
            if (offset > 14) {
                comps.push({ type: 'cooling_system', col: Math.floor(cols * 0.7), row: Math.floor(rows * 2 / 3) });
            }
        }

        var obstacles = [];
        if (hasObstacles) {
            var numObs = 4 + Math.floor(offset / 3);
            for (var o = 0; o < numObs; o++) {
                var oCol = 2 + ((seed * (o + 1) * 3) % (cols - 4));
                var oRow = 1 + ((seed * (o + 1) * 7) % (rows - 2));
                if (oCol > 1 && oCol < cols - 2) {
                    obstacles.push({ col: oCol, row: oRow });
                }
            }
        }

        var env = {};
        if (hasMagnetic) {
            env.magneticFields = [{ col: Math.floor(cols / 2) + 1, row: Math.floor(rows / 3), radius: 2 }];
            if (offset > 15) {
                env.magneticFields.push({ col: Math.floor(cols / 2) + 1, row: Math.floor(rows * 2 / 3), radius: 2 });
            }
        }
        if (hasTemperature) {
            env.temperatureZones = [{ col: Math.floor(cols * 0.65), row: midRow, radius: 2, temperature: 80 + Math.floor(offset / 3) }];
            if (offset > 14) {
                env.temperatureZones.push({ col: Math.floor(cols * 0.65), row: midRow + 3, radius: 2, temperature: 85 + Math.floor(offset / 4) });
            }
        }

        var objectives = [{ type: 'lightAllBulbs', count: bulbs }];
        if (motors > 0) {
            objectives.push({ type: 'powerAllMotors', count: motors });
        }

        var starBase = 30 + offset * 2;
        return {
            id: levelNum,
            name: this._advancedNames[nameIdx],
            description: this._advancedDescriptions[descIdx],
            difficulty: 'ADVANCED',
            gridCols: cols,
            gridRows: rows,
            objectives: objectives,
            starThresholds: [starBase + 20, starBase + 10, starBase],
            timeLimit: timeLimit,
            stepLimit: stepLimit,
            availableComponents: ['wire'],
            fixedComponents: comps,
            obstacles: obstacles,
            hints: [],
            environment: env
        };
    },

    _generateLevel: function (levelNum, template) {
        return {
            id: levelNum,
            name: template.name,
            description: template.description,
            difficulty: template.difficulty,
            gridCols: template.gridCols,
            gridRows: template.gridRows,
            objectives: template.objectives,
            starThresholds: template.starThresholds,
            timeLimit: template.timeLimit,
            stepLimit: template.stepLimit,
            availableComponents: template.availableComponents,
            fixedComponents: template.fixedComponents,
            obstacles: template.obstacles || [],
            hints: template.hints || [],
            environment: template.environment || {},
            calculateStars: function (steps, time) {
                var s = this.starThresholds;
                if (steps <= s[2]) return 3;
                if (steps <= s[1]) return 2;
                if (steps <= s[0]) return 1;
                return 0;
            }
        };
    }
};