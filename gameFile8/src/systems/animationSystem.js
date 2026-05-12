const AnimationStates = {
    IDLE: 'idle',
    WALK: 'walk',
    RUN: 'run',
    JUMP: 'jump',
    ATTACK_LIGHT: 'attack_light',
    ATTACK_MEDIUM: 'attack_medium',
    ATTACK_HEAVY: 'attack_heavy',
    HIT: 'hit',
    FALL: 'fall',
    DEAD: 'dead',
    BLOCK: 'block'
};

class StateMachine {
    constructor(owner) {
        this.owner = owner;
        this.currentState = AnimationStates.IDLE;
        this.previousState = null;
        this.stateTransitions = {};
        this.stateCallbacks = {};
    }

    addTransition(from, to, condition) {
        if (!this.stateTransitions[from]) {
            this.stateTransitions[from] = [];
        }
        this.stateTransitions[from].push({ to, condition });
    }

    onStateEnter(state, callback) {
        if (!this.stateCallbacks[state]) {
            this.stateCallbacks[state] = {};
        }
        this.stateCallbacks[state].enter = callback;
    }

    onStateExit(state, callback) {
        if (!this.stateCallbacks[state]) {
            this.stateCallbacks[state] = {};
        }
        this.stateCallbacks[state].exit = callback;
    }

    onStateUpdate(state, callback) {
        if (!this.stateCallbacks[state]) {
            this.stateCallbacks[state] = {};
        }
        this.stateCallbacks[state].update = callback;
    }

    setState(newState) {
        if (this.currentState === newState) return false;
        
        if (this.stateCallbacks[this.currentState] && this.stateCallbacks[this.currentState].exit) {
            this.stateCallbacks[this.currentState].exit.call(this.owner);
        }
        
        this.previousState = this.currentState;
        this.currentState = newState;
        
        if (this.stateCallbacks[newState] && this.stateCallbacks[newState].enter) {
            this.stateCallbacks[newState].enter.call(this.owner);
        }
        
        return true;
    }

    update() {
        const transitions = this.stateTransitions[this.currentState];
        if (transitions) {
            for (const transition of transitions) {
                if (transition.condition.call(this.owner)) {
                    this.setState(transition.to);
                    break;
                }
            }
        }
        
        if (this.stateCallbacks[this.currentState] && this.stateCallbacks[this.currentState].update) {
            this.stateCallbacks[this.currentState].update.call(this.owner);
        }
    }

    getState() {
        return this.currentState;
    }

    isInState(state) {
        return this.currentState === state;
    }
}

class AnimationSystem {
    static createPlayerAnimations(scene) {
        const frameRate = 10;
        
        scene.anims.create({
            key: 'player-idle',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate / 2,
            repeat: -1
        });
        
        scene.anims.create({
            key: 'player-walk',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate,
            repeat: -1
        });
        
        scene.anims.create({
            key: 'player-jump',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'player-attack-light',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate * 1.5,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'player-attack-medium',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate * 1.2,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'player-attack-heavy',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'player-hit',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'player-fall',
            frames: [{ key: 'player', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
    }

    static createEnemyAnimations(scene) {
        const frameRate = 8;
        
        scene.anims.create({
            key: 'enemy-idle',
            frames: [{ key: 'enemy', frame: 0 }],
            frameRate: frameRate / 2,
            repeat: -1
        });
        
        scene.anims.create({
            key: 'enemy-walk',
            frames: [{ key: 'enemy', frame: 0 }],
            frameRate: frameRate,
            repeat: -1
        });
        
        scene.anims.create({
            key: 'enemy-attack',
            frames: [{ key: 'enemy', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'enemy-hit',
            frames: [{ key: 'enemy', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
        
        scene.anims.create({
            key: 'enemy-fall',
            frames: [{ key: 'enemy', frame: 0 }],
            frameRate: frameRate,
            repeat: 0
        });
    }

    static createPlaceholderGraphics(scene) {
        const playerGraphics = scene.make.graphics({ x: 0, y: 0, add: false });
        
        playerGraphics.fillStyle(0x4488ff);
        playerGraphics.fillRect(0, 0, 64, 96);
        
        playerGraphics.fillStyle(0xffcc99);
        playerGraphics.fillRect(16, 0, 32, 32);
        
        playerGraphics.fillStyle(0x000000);
        playerGraphics.fillRect(24, 10, 6, 6);
        playerGraphics.fillRect(36, 10, 6, 6);
        
        playerGraphics.fillStyle(0x884422);
        playerGraphics.fillRect(8, 70, 20, 26);
        playerGraphics.fillRect(36, 70, 20, 26);
        
        playerGraphics.generateTexture('player', 64, 96);
        
        const enemyGraphics = scene.make.graphics({ x: 0, y: 0, add: false });
        
        enemyGraphics.fillStyle(0xff4444);
        enemyGraphics.fillRect(0, 0, 64, 96);
        
        enemyGraphics.fillStyle(0x66cc66);
        enemyGraphics.fillRect(16, 0, 32, 32);
        
        enemyGraphics.fillStyle(0x000000);
        enemyGraphics.fillRect(24, 10, 6, 6);
        enemyGraphics.fillRect(36, 10, 6, 6);
        
        enemyGraphics.fillStyle(0x444444);
        enemyGraphics.fillRect(8, 70, 20, 26);
        enemyGraphics.fillRect(36, 70, 20, 26);
        
        enemyGraphics.generateTexture('enemy', 64, 96);
        
        const bossGraphics = scene.make.graphics({ x: 0, y: 0, add: false });
        
        bossGraphics.fillStyle(0x880088);
        bossGraphics.fillRect(0, 0, 96, 128);
        
        bossGraphics.fillStyle(0xffcc00);
        bossGraphics.fillRect(24, 0, 48, 48);
        
        bossGraphics.fillStyle(0xff0000);
        bossGraphics.fillRect(36, 15, 10, 10);
        bossGraphics.fillRect(52, 15, 10, 10);
        
        bossGraphics.fillStyle(0x440044);
        bossGraphics.fillRect(12, 100, 30, 28);
        bossGraphics.fillRect(54, 100, 30, 28);
        
        bossGraphics.generateTexture('boss', 96, 128);
    }
}