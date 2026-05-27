window.addEventListener('load', () => {
    try {
        console.log('雪人兄弟 - 游戏初始化开始...');
        const game = new Game();
        window.snowmanBros = game;
        console.log('雪人兄弟 - 游戏初始化完成!');
    } catch (e) {
        console.error('游戏初始化失败:', e);
        const loadingScreen = document.getElementById('loading-screen');
        if (loadingScreen) {
            loadingScreen.innerHTML = '<div style="color:red;padding:20px;"><h2>游戏加载失败</h2><p>' + e.message + '</p></div>';
        }
    }
});