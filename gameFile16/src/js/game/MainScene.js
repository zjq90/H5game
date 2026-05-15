class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
    }

    preload() {
        console.log('📦 MainScene: preload');
    }

    create() {
        console.log('📦 MainScene: create');
        
        this.scene.launch('GameScene');
        
        this.time.delayedCall(100, () => {
            this.gameScene = this.scene.get('GameScene');
            console.log('📦 MainScene: GameScene 已获取');
            
            this.setupEventListeners();
            this.startGame();
        });
    }

    setupEventListeners() {
        if (this.gameScene) {
            this.gameScene.events.on('showActions', this.showActionButtons.bind(this));
            this.gameScene.events.on('gameHu', this.handleHu.bind(this));
            this.gameScene.events.on('gameDraw', this.handleDraw.bind(this));
            this.gameScene.events.on('tileDiscarded', this.updateUI.bind(this));
            console.log('📦 MainScene: 事件监听器已设置');
        }
    }

    startGame() {
        if (this.gameScene && window.gameConfig) {
            console.log('📦 MainScene: 启动游戏，配置:', window.gameConfig);
            this.gameScene.events.emit('startGame', window.gameConfig);
        }
    }

    showActionButtons(actions) {
        const event = new CustomEvent('showActionButtons', { detail: { actions } });
        document.dispatchEvent(event);
    }

    handleHu(data) {
        const event = new CustomEvent('gameHu', { detail: data });
        document.dispatchEvent(event);
    }

    handleDraw() {
        const event = new CustomEvent('gameDraw');
        document.dispatchEvent(event);
    }

    updateUI(data) {
        const event = new CustomEvent('updateUI', { detail: data });
        document.dispatchEvent(event);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = { MainScene };
}