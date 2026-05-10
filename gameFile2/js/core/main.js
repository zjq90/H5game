document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    const audio = new AudioManager();
    const game = new Game(canvas, audio);
    const ui = new UIManager(game);

    setInterval(() => {
        ui.update();
    }, 100);

    game.start();
    ui.update();

    console.log('军事塔防游戏已加载完成!');
    console.log('游戏说明:');
    console.log('- 点击右侧防御塔，然后点击地图空地放置');
    console.log('- 点击已放置的塔可以升级或出售');
    console.log('- 右键点击或按Escape取消选择');
    console.log('- 空格键暂停/继续游戏');
    console.log('- 阻止敌人到达终点!');
});
