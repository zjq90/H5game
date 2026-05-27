class LevelSelectScene extends BaseScene {
    constructor(game) {
        super(game);
        this.currentPage = 0;
        this.levelsPerPage = 20;
        this.selectedLevel = 1;
        this.mode = 'single';
        this.animTimer = 0;
        this.bossLevels = [10, 20, 30, 40, 50, 60, 70, 80];
    }

    enter(params = {}) {
        super.enter(params);
        this.mode = params.mode || 'single';
        this.currentPage = 0;
        this.selectedLevel = 1;
    }

    update(deltaTime) {
        this.animTimer += deltaTime;

        const cols = 5;
        const rows = 4;
        const totalPages = Math.ceil(GameConfig.LEVELS.TOTAL_LEVELS / this.levelsPerPage);
        const pageStart = this.currentPage * this.levelsPerPage;

        if (inputManager.isKeyPressed('ARROWLEFT') || inputManager.isKeyPressed('A')) {
            this.selectedLevel = Math.max(1, this.selectedLevel - 1);
        }
        if (inputManager.isKeyPressed('ARROWRIGHT') || inputManager.isKeyPressed('D')) {
            this.selectedLevel = Math.min(GameConfig.LEVELS.TOTAL_LEVELS, this.selectedLevel + 1);
        }
        if (inputManager.isKeyPressed('ARROWUP') || inputManager.isKeyPressed('W')) {
            this.selectedLevel = Math.max(1, this.selectedLevel - cols);
        }
        if (inputManager.isKeyPressed('ARROWDOWN') || inputManager.isKeyPressed('S')) {
            this.selectedLevel = Math.min(GameConfig.LEVELS.TOTAL_LEVELS, this.selectedLevel + cols);
        }

        const currentRow = Math.floor((this.selectedLevel - 1) / cols);
        const pageOfLevel = Math.floor(currentRow / rows);
        if (pageOfLevel !== this.currentPage) {
            this.currentPage = pageOfLevel;
        }

        if (inputManager.isKeyPressed('Q') || inputManager.isKeyPressed('PAGEUP')) {
            this.currentPage = Math.max(0, this.currentPage - 1);
            this.selectedLevel = this.currentPage * this.levelsPerPage + 1;
        }
        if (inputManager.isKeyPressed('E') || inputManager.isKeyPressed('PAGEDOWN')) {
            this.currentPage = Math.min(totalPages - 1, this.currentPage + 1);
            this.selectedLevel = Math.min(this.currentPage * this.levelsPerPage + 1, GameConfig.LEVELS.TOTAL_LEVELS);
        }

        if (inputManager.isStartPressed() || inputManager.isKeyPressed('J') || inputManager.isKeyPressed('K')) {
            this.confirmSelection();
        }

        if (inputManager.isKeyPressed('ESCAPE')) {
            this.game.changeScene('MenuScene');
        }
    }

    confirmSelection() {
        const level = this.selectedLevel;
        this.game.setLevel(level);
        
        if (this.mode === 'boss') {
            const bossLevel = Helpers.getBossLevel(level);
            this.game.setLevel(bossLevel);
            this.game.changeScene('BossScene', { level: bossLevel });
        } else if (Helpers.isBossLevel(level)) {
            this.game.changeScene('BossScene', { level: level });
        } else {
            this.game.changeScene('GameScene', { level: level, mode: this.mode });
        }

        audioManager.playTone(600, 0.1, 'sine', 0.2);
    }

    render(ctx) {
        this.renderBackground(ctx);
        this.renderTitle(ctx);
        this.renderLevelGrid(ctx);
        this.renderPageInfo(ctx);
        this.renderLevelInfo(ctx);
        this.renderControls(ctx);
    }

    renderBackground(ctx) {
        const gradient = ctx.createLinearGradient(0, 0, 0, GameConfig.HEIGHT);
        gradient.addColorStop(0, '#1a3a5c');
        gradient.addColorStop(1, '#0d1b2a');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, GameConfig.WIDTH, GameConfig.HEIGHT);
    }

    renderTitle(ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        
        let title = '关卡选择';
        if (this.mode === 'boss') title = 'BOSS挑战';
        else if (this.mode === 'coop') title = '双人协作 - 关卡选择';
        
        ctx.fillText(title, GameConfig.WIDTH / 2, 45);
    }

    renderLevelGrid(ctx) {
        const cols = 5;
        const rows = 4;
        const startX = 120;
        const startY = 80;
        const cellWidth = 150;
        const cellHeight = 70;
        const pageStart = this.currentPage * this.levelsPerPage;

        for (let row = 0; row < rows; row++) {
            for (let col = 0; col < cols; col++) {
                const levelNum = pageStart + row * cols + col + 1;
                if (levelNum > GameConfig.LEVELS.TOTAL_LEVELS) break;

                const x = startX + col * cellWidth;
                const y = startY + row * cellHeight;
                const isSelected = levelNum === this.selectedLevel;
                const isBoss = Helpers.isBossLevel(levelNum);
                const isUnlocked = levelNum <= this.game.maxUnlockedLevel;

                this.renderLevelCell(ctx, x, y, cellWidth - 10, cellHeight - 10, levelNum, isSelected, isBoss, isUnlocked);
            }
        }
    }

    renderLevelCell(ctx, x, y, width, height, levelNum, isSelected, isBoss, isUnlocked) {
        ctx.save();

        const levelType = Helpers.getLevelType(levelNum);
        let bgColor = isUnlocked ? 'rgba(100, 150, 200, 0.3)' : 'rgba(50, 50, 50, 0.3)';
        let borderColor = '#555555';

        if (isBoss) {
            bgColor = isUnlocked ? 'rgba(200, 50, 50, 0.4)' : 'rgba(100, 30, 30, 0.3)';
            borderColor = '#FF4444';
        }

        switch (levelType) {
            case 'snow_mountain': borderColor = isUnlocked ? '#87CEEB' : '#555555'; break;
            case 'ice_cave': borderColor = isUnlocked ? '#00BFFF' : '#555555'; break;
            case 'storm_canyon': borderColor = isUnlocked ? '#9370DB' : '#555555'; break;
            case 'lava_dungeon': borderColor = isUnlocked ? '#FF6347' : '#555555'; break;
        }

        if (isSelected) {
            bgColor = isBoss ? 'rgba(200, 50, 50, 0.6)' : 'rgba(135, 206, 235, 0.4)';
            const pulse = Math.sin(this.animTimer * 4) * 2;
            ctx.shadowColor = isBoss ? '#FF4444' : '#87CEEB';
            ctx.shadowBlur = 10 + pulse;
        }

        ctx.fillStyle = bgColor;
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, 8);
        ctx.fill();

        ctx.strokeStyle = borderColor;
        ctx.lineWidth = isSelected ? 3 : 1.5;
        ctx.beginPath();
        ctx.roundRect(x, y, width, height, 8);
        ctx.stroke();

        ctx.shadowBlur = 0;

        if (!isUnlocked) {
            ctx.fillStyle = 'rgba(100, 100, 100, 0.5)';
            ctx.font = '24px Arial';
            ctx.textAlign = 'center';
            ctx.fillText('🔒', x + width / 2, y + height / 2 + 4);
        } else {
            ctx.fillStyle = isBoss ? '#FF8888' : '#FFFFFF';
            ctx.font = isSelected ? 'bold 22px Arial' : '20px Arial';
            ctx.textAlign = 'center';

            if (isBoss) {
                ctx.fillText(`💀${levelNum}`, x + width / 2, y + height / 2 + 2);
            } else {
                ctx.fillText(`${levelNum}`, x + width / 2, y + height / 2 + 2);
            }

            if (isBoss) {
                ctx.fillStyle = '#FF6666';
                ctx.font = '10px Arial';
                ctx.fillText('BOSS', x + width / 2, y + 14);
            }
        }

        ctx.restore();
    }

    renderPageInfo(ctx) {
        const totalPages = Math.ceil(GameConfig.LEVELS.TOTAL_LEVELS / this.levelsPerPage);
        
        ctx.fillStyle = '#87CEEB';
        ctx.font = '16px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`第 ${this.currentPage + 1} / ${totalPages} 页`, GameConfig.WIDTH / 2, GameConfig.HEIGHT - 80);
    }

    renderLevelInfo(ctx) {
        const level = this.selectedLevel;
        const levelType = Helpers.getLevelType(level);
        const isBoss = Helpers.isBossLevel(level);
        
        const typeNames = {
            snow_mountain: '雪山阶梯',
            ice_cave: '冰洞迷宫',
            storm_canyon: '风暴峡谷',
            lava_dungeon: '熔岩地牢'
        };

        ctx.fillStyle = '#FFFFFF';
        ctx.font = '18px Arial';
        ctx.textAlign = 'center';
        
        let info = `关卡 ${level} - ${typeNames[levelType] || '雪山阶梯'}`;
        if (isBoss) info += ' [BOSS战]';
        ctx.fillText(info, GameConfig.WIDTH / 2, GameConfig.HEIGHT - 55);
    }

    renderControls(ctx) {
        ctx.fillStyle = 'rgba(200, 220, 240, 0.5)';
        ctx.font = '13px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('WASD/方向键: 选择关卡  |  J/K/Enter: 确认  |  Q/E: 翻页  |  ESC: 返回', GameConfig.WIDTH / 2, GameConfig.HEIGHT - 20);
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = LevelSelectScene;
}