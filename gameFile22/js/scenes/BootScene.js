class BootScene extends Phaser.Scene {
    constructor() {
        super({ key: GameConfig.SCENES.BOOT });
    }
    
    init() {
        const loadingBar = document.getElementById('loading-bar');
        const loadingText = document.getElementById('loading-text');
        
        if (loadingBar) {
            loadingBar.style.width = '100%';
        }
        if (loadingText) {
            loadingText.textContent = '加载完成！';
        }
    }
    
    preload() {
        this.load.on('complete', () => {
            console.log('资源加载完成');
        });
    }
    
    create() {
        try {
            AudioManager.init();
            AudioManager.resume();
        } catch (e) {
            console.warn('音频初始化失败:', e);
        }
        
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.style.opacity = '0';
            setTimeout(() => {
                loadingScreen.style.display = 'none';
            }, 500);
        }
        
        setTimeout(() => {
            this.scene.start(GameConfig.SCENES.MENU);
        }, 600);
    }
}