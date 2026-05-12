const GameConfig = {
    width: 960,
    height: 540,
    physics: {
        gravity: { y: 800 },
        debug: false
    },
    player: {
        speed: 200,
        jumpForce: -500,
        maxHealth: 100,
        attackDamage: {
            light: 10,
            medium: 20,
            heavy: 35
        }
    },
    enemy: {
        speed: 120,
        maxHealth: {
            normal: 50,
            elite: 100,
            boss: 300
        },
        attackDamage: {
            normal: 8,
            elite: 15,
            boss: 25
        }
    },
    combat: {
        comboTimeout: 1500,
        hitFreezeTime: 100,
        screenShakeIntensity: 0.02
    },
    levels: {
        1: {
            name: "街头",
            width: 3000,
            waves: [
                {
                    type: "normal",
                    enemies: [
                        { type: "normal", x: 800, y: 400 },
                        { type: "normal", x: 1000, y: 400 }
                    ]
                },
                {
                    type: "normal",
                    enemies: [
                        { type: "normal", x: 1500, y: 400 },
                        { type: "normal", x: 1700, y: 400 },
                        { type: "normal", x: 1900, y: 400 }
                    ]
                },
                {
                    type: "elite",
                    enemies: [
                        { type: "elite", x: 2200, y: 400 }
                    ]
                }
            ]
        },
        2: {
            name: "工厂",
            width: 3500,
            waves: [
                {
                    type: "normal",
                    enemies: [
                        { type: "normal", x: 800, y: 400 },
                        { type: "normal", x: 1000, y: 400 },
                        { type: "normal", x: 1200, y: 400 }
                    ]
                },
                {
                    type: "elite",
                    enemies: [
                        { type: "elite", x: 1800, y: 400 },
                        { type: "normal", x: 2000, y: 400 }
                    ]
                },
                {
                    type: "elite",
                    enemies: [
                        { type: "elite", x: 2600, y: 400 },
                        { type: "elite", x: 2800, y: 400 }
                    ]
                }
            ]
        },
        3: {
            name: "BOSS战",
            width: 1200,
            waves: [
                {
                    type: "boss",
                    enemies: [
                        { type: "boss", x: 800, y: 350 }
                    ]
                }
            ]
        }
    }
};

const Player1Controls = {
    left: Phaser.Input.Keyboard.KeyCodes.A,
    right: Phaser.Input.Keyboard.KeyCodes.D,
    up: Phaser.Input.Keyboard.KeyCodes.W,
    down: Phaser.Input.Keyboard.KeyCodes.S,
    jump: Phaser.Input.Keyboard.KeyCodes.W,
    lightAttack: Phaser.Input.Keyboard.KeyCodes.J,
    mediumAttack: Phaser.Input.Keyboard.KeyCodes.K,
    heavyAttack: Phaser.Input.Keyboard.KeyCodes.L
};

const Player2Controls = {
    left: Phaser.Input.Keyboard.KeyCodes.LEFT,
    right: Phaser.Input.Keyboard.KeyCodes.RIGHT,
    up: Phaser.Input.Keyboard.KeyCodes.UP,
    down: Phaser.Input.Keyboard.KeyCodes.DOWN,
    jump: Phaser.Input.Keyboard.KeyCodes.UP,
    lightAttack: Phaser.Input.Keyboard.KeyCodes.NUMPAD_ONE,
    mediumAttack: Phaser.Input.Keyboard.KeyCodes.NUMPAD_TWO,
    heavyAttack: Phaser.Input.Keyboard.KeyCodes.NUMPAD_THREE
};