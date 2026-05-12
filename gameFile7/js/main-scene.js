class MainScene extends Phaser.Scene {
    constructor() {
        super({ key: 'MainScene' });
        this.team1 = [];
        this.team2 = [];
        this.ball = null;
        this.tacticsManager = null;
        this.aiManager1 = null;
        this.aiManager2 = null;
        this.penaltyGame = null;
        this.controlledPlayer = null;
    }
    
    create() {
        this.createPitch();
        
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
        
        this.tacticsManager = new TacticsManager(this);
        
        this.events.on('startMatch', this.startMatch, this);
        this.events.on('startPenalty', this.startPenalty, this);
    }
    
    createPitch() {
        const { PITCH_X, PITCH_Y, PITCH_WIDTH, PITCH_HEIGHT } = GameConfig;
        
        const pitchBackground = this.add.rectangle(
            PITCH_X + PITCH_WIDTH / 2,
            PITCH_Y + PITCH_HEIGHT / 2,
            PITCH_WIDTH,
            PITCH_HEIGHT,
            0x2E8B57
        );
        pitchBackground.setStrokeStyle(4, 0x1a5f3a);
        
        const grassPattern = this.add.graphics();
        grassPattern.fillStyle(0x3CB371, 0.3);
        for (let i = 0; i < PITCH_WIDTH; i += 40) {
            if ((i / 40) % 2 === 0) {
                grassPattern.fillRect(PITCH_X + i, PITCH_Y, 40, PITCH_HEIGHT);
            }
        }
        
        const graphics = this.add.graphics();
        graphics.lineStyle(3, 0xffffff, 0.9);
        
        graphics.strokeRect(PITCH_X, PITCH_Y, PITCH_WIDTH, PITCH_HEIGHT);
        
        graphics.lineBetween(
            PITCH_X + PITCH_WIDTH / 2, PITCH_Y,
            PITCH_X + PITCH_WIDTH / 2, PITCH_Y + PITCH_HEIGHT
        );
        
        const centerX = PITCH_X + PITCH_WIDTH / 2;
        const centerY = PITCH_Y + PITCH_HEIGHT / 2;
        graphics.strokeCircle(centerX, centerY, 70);
        
        graphics.fillCircle(centerX, centerY, 5);
        
        graphics.strokeRect(PITCH_X, centerY - 90, 130, 180);
        graphics.strokeRect(PITCH_X + PITCH_WIDTH - 130, centerY - 90, 130, 180);
        
        graphics.strokeRect(PITCH_X, centerY - 50, 50, 100);
        graphics.strokeRect(PITCH_X + PITCH_WIDTH - 50, centerY - 50, 50, 100);
        
        graphics.fillStyle(0xffffff, 1);
        graphics.fillCircle(PITCH_X + 130, centerY, 5);
        graphics.fillCircle(PITCH_X + PITCH_WIDTH - 130, centerY, 5);
        
        graphics.lineStyle(5, 0xffffff, 1);
        graphics.lineBetween(PITCH_X, centerY - 80, PITCH_X, centerY + 80);
        graphics.lineBetween(PITCH_X + PITCH_WIDTH, centerY - 80, PITCH_X + PITCH_WIDTH, centerY + 80);
        
        this.createCornerFlags(PITCH_X, PITCH_Y, PITCH_WIDTH, PITCH_HEIGHT);
    }
    
    createCornerFlags(x, y, width, height) {
        const corners = [
            { x: x, y: y },
            { x: x + width, y: y },
            { x: x, y: y + height },
            { x: x + width, y: y + height }
        ];
        
        corners.forEach((corner, index) => {
            const flag = this.add.graphics();
            flag.fillStyle(0xff4444, 1);
            flag.fillTriangle(0, -5, 15, -10, 0, -20);
            flag.x = corner.x;
            flag.y = corner.y;
            
            const pole = this.add.graphics();
            pole.lineStyle(2, 0xffffff, 1);
            pole.lineBetween(0, 0, 0, -25);
            pole.x = corner.x;
            pole.y = corner.y;
        });
    }
    
    startMatch() {
        this.clearField();
        
        const formation = GameConfig.FORMATIONS[GameState.selectedFormation];
        const { PITCH_X, PITCH_Y, PITCH_WIDTH, PITCH_HEIGHT } = GameConfig;
        
        for (let i = 0; i < formation.positions.length; i++) {
            const pos = formation.positions[i];
            let x, y;
            
            if (pos.role === 'gk') {
                x = PITCH_X + 30;
                y = PITCH_Y + PITCH_HEIGHT / 2;
            } else {
                x = PITCH_X + PITCH_WIDTH * (0.15 + pos.x * 0.35);
                y = PITCH_Y + PITCH_HEIGHT * pos.y;
            }
            
            const player = new Player(this, x, y, 1, pos.role, i);
            player.homePosition = { x, y };
            this.team1.push(player);
        }
        
        for (let i = 0; i < formation.positions.length; i++) {
            const pos = formation.positions[i];
            let x, y;
            
            if (pos.role === 'gk') {
                x = PITCH_X + PITCH_WIDTH - 30;
                y = PITCH_Y + PITCH_HEIGHT / 2;
            } else {
                x = PITCH_X + PITCH_WIDTH * (0.85 - pos.x * 0.35);
                y = PITCH_Y + PITCH_HEIGHT * pos.y;
            }
            
            const player = new Player(this, x, y, 2, pos.role, i);
            player.homePosition = { x, y };
            this.team2.push(player);
        }
        
        const ballX = PITCH_X + PITCH_WIDTH / 2;
        const ballY = PITCH_Y + PITCH_HEIGHT / 2;
        this.ball = new Ball(this, ballX, ballY);
        
        this.aiManager1 = new AITeamManager(this, 1);
        this.aiManager2 = new AITeamManager(this, 2);
        
        this.selectNearestPlayerToBall();
        
        GameState.time = 0;
        GameState.score = { team1: 0, team2: 0 };
        GameState.currentScene = 'match';
        
        this.updateHUD();
    }
    
    startPenalty() {
        this.clearField();
        this.penaltyGame = new PenaltyGame(this);
        this.penaltyGame.start();
    }
    
    clearField() {
        this.team1.forEach(p => p.destroy());
        this.team2.forEach(p => p.destroy());
        if (this.ball) this.ball.destroy();
        if (this.penaltyGame) this.penaltyGame.destroy();
        
        this.team1 = [];
        this.team2 = [];
        this.ball = null;
        this.penaltyGame = null;
        this.controlledPlayer = null;
    }
    
    update(time, delta) {
        if (GameState.isPaused) return;
        
        if (GameState.currentScene === 'match') {
            this.updateMatch(time, delta);
        } else if (GameState.currentScene === 'penalty' && this.penaltyGame) {
            this.penaltyGame.update(time, delta);
        }
    }
    
    updateMatch(time, delta) {
        GameState.time += delta / 1000;
        
        this.team1.forEach(p => p.update(time, delta));
        this.team2.forEach(p => p.update(time, delta));
        
        if (this.ball) {
            this.ball.update(time, delta);
        }
        
        if (this.aiManager1) this.aiManager1.update(delta);
        if (this.aiManager2) this.aiManager2.update(delta);
        
        this.handleInput();
        this.updateHUD();
        
        if (GameState.time >= GameConfig.GAME_TIME) {
            this.endMatch();
        }
    }
    
    handleInput() {
        if (!this.controlledPlayer) return;
        
        if (Phaser.Input.Keyboard.JustDown(this.keyA)) {
            if (this.controlledPlayer.hasBall) {
                const teammate = this.findNearestTeammate();
                if (teammate) {
                    this.controlledPlayer.passTo(teammate);
                }
            } else {
                this.selectNearestPlayerToBall();
            }
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.keyS)) {
            if (this.controlledPlayer.hasBall) {
                this.controlledPlayer.shoot();
            }
        }
        
        if (Phaser.Input.Keyboard.JustDown(this.keyD)) {
            if (!this.controlledPlayer.hasBall) {
                this.controlledPlayer.slide();
            }
        }
    }
    
    findNearestTeammate() {
        if (!this.controlledPlayer || !this.ball) return null;
        
        const teammates = this.controlledPlayer.team === 1 ? this.team1 : this.team2;
        let nearest = null;
        let minDist = Infinity;
        
        for (const mate of teammates) {
            if (mate === this.controlledPlayer || mate.hasBall) continue;
            
            const dist = Phaser.Math.Distance.Between(
                this.controlledPlayer.container.x,
                this.controlledPlayer.container.y,
                mate.container.x,
                mate.container.y
            );
            
            if (dist < minDist && dist < 300) {
                minDist = dist;
                nearest = mate;
            }
        }
        
        return nearest;
    }
    
    selectNearestPlayerToBall() {
        if (!this.ball) return;
        
        const myTeam = this.team1;
        let nearest = null;
        let minDist = Infinity;
        
        for (const player of myTeam) {
            if (player.role === 'gk') continue;
            
            const dist = Phaser.Math.Distance.Between(
                player.container.x, player.container.y,
                this.ball.sprite.x, this.ball.sprite.y
            );
            
            if (dist < minDist) {
                minDist = dist;
                nearest = player;
            }
        }
        
        if (nearest) {
            if (this.controlledPlayer) {
                this.controlledPlayer.isPlayerControlled = false;
            }
            
            this.controlledPlayer = nearest;
            nearest.isPlayerControlled = true;
        }
    }
    
    updateHUD() {
        const minutes = Math.floor(GameState.time / 60);
        const seconds = Math.floor(GameState.time % 60);
        const timeStr = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        
        const team1Name = GameConfig.TEAMS[GameState.selectedTeam].name;
        const team2Name = GameConfig.TEAMS[GameState.opponentTeam].name;
        
        document.getElementById('team1-name').textContent = team1Name;
        document.getElementById('team2-name').textContent = team2Name;
        document.getElementById('score').textContent = 
            `${GameState.score.team1} - ${GameState.score.team2}`;
        document.getElementById('game-time').textContent = timeStr;
    }
    
    endMatch() {
        GameState.isPaused = true;
        
        let result = '';
        if (GameState.score.team1 > GameState.score.team2) {
            result = '你赢了!';
        } else if (GameState.score.team1 < GameState.score.team2) {
            result = '你输了!';
        } else {
            result = '平局!';
        }
        
        const endText = this.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2,
            result,
            { fontSize: '64px', fill: '#00ff88', fontWeight: 'bold' }
        );
        endText.setOrigin(0.5);
        
        this.add.text(
            GameConfig.WIDTH / 2,
            GameConfig.HEIGHT / 2 + 80,
            '点击任意键返回菜单',
            { fontSize: '20px', fill: '#aaa' }
        ).setOrigin(0.5);
        
        this.input.keyboard.once('keydown', () => {
            this.clearField();
            GameState.currentScene = 'menu';
            GameState.isPaused = false;
            document.getElementById('game-menu').classList.remove('hidden');
            document.getElementById('game-hud').classList.add('hidden');
            document.getElementById('pause-menu').classList.add('hidden');
        });
    }
}