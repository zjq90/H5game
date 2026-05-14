class GameScene extends Phaser.Scene {
    constructor() {
        super({ key: 'GameScene' });
    }

    init() {
        this.gameState = GameState.SERVING;
        this.isPointActive = false;
        this.ballLanded = false;
        this.firstServe = true;
        this.server = 1;
    }

    create() {
        this.cameras.main.setBackgroundColor('#1a1a2e');
        
        this.tennisCourt = new TennisCourt(this);
        this.soundSystem = new SoundSystem(this);
        this.scoreSystem = new ScoreSystem(this);
        this.inputSystem = new InputSystem(this);

        this.player1 = new Player(this, 1, false);
        this.player2 = new AIOpponent(this, 2, this.game.difficulty || 'medium');

        this.ball = new Ball(this, GameConfig.width / 2, GameConfig.height / 2);

        this.input.on('pointerdown', () => {
            try {
                this.soundSystem.resume();
            } catch(e) {
                console.log('Sound resume error:', e);
            }
        });

        this.createHints();
        
        this.time.delayedCall(500, () => {
            this.getUIScene();
        });
        
        this.time.delayedCall(1500, () => {
            this.startPoint();
        });
    }

    getUIScene() {
        try {
            this.uiScene = this.scene.get('UIScene');
        } catch(e) {
            console.log('Get UIScene error:', e);
            this.time.delayedCall(500, () => this.getUIScene());
        }
    }

    createHints() {
        this.hintText = this.add.text(
            GameConfig.width / 2,
            110,
            '按空格键击球 | Q上旋 | E下旋',
            {
                fontSize: '16px',
                fill: '#888888',
                align: 'center'
            }
        ).setOrigin(0.5).setDepth(200);
    }

    update() {
        if (this.gameState === GameState.PAUSED) return;

        const input = this.inputSystem.getInput();

        this.player1.update(input, this.ball);
        this.player2.updateAI(this.ball);

        if (this.inputSystem.isSpaceJustDown()) {
            if (this.gameState === GameState.SERVING && !this.player1.isServing) {
                this.player1.startServe();
            } else if (this.gameState === GameState.PLAYING) {
                this.player1.startSwing(this.ball);
            }
        }

        if (input.topspin) {
            this.player1.spinType = SpinType.TOPSPIN;
        } else if (input.slice) {
            this.player1.spinType = SpinType.SLICE;
        } else {
            this.player1.spinType = SpinType.FLAT;
        }

        if (this.player1.isServing) {
            this.updateServe();
        }

        if (this.ball.active) {
            this.ball.update();
            this.checkCollisions();
        }

        if (this.inputSystem.isEscJustDown()) {
            this.togglePause();
        }
    }

    updateServe() {
        if (this.player1.serveState === ServeState.TOSS) {
            this.ball.x = this.player1.x + 30;
            this.ball.y = this.player1.y - 10 - this.player1.serveTossHeight * 0.5;
            this.ball.z = this.player1.serveTossHeight;
            this.ball.updateSpritePositions();
            
            this.player1.updateServe(this.ball);
        }
    }

    checkCollisions() {
        [this.player1, this.player2].forEach((player) => {
            if (player.isSwinging) {
                const racketPos = player.getRacketPosition();
                const dx = this.ball.x - racketPos.x;
                const dy = this.ball.y - racketPos.y;
                const dz = this.ball.z - racketPos.z;
                const distance = Math.sqrt(dx * dx + dy * dy + dz * dz);

                const hitRadius = 45;

                if (distance < hitRadius) {
                    this.hitBall(player);
                }
            }
        });
    }

    hitBall(player) {
        const hitDir = player.getHitDirection();
        const spin = player.getSpin();
        
        let powerMultiplier = 1;
        const swingProgress = (Date.now() - player.swingStartTime) / player.swingDuration;
        let timing = 'miss';
        
        if (swingProgress > 0.3 && swingProgress < 0.7) {
            powerMultiplier = 1.35;
            timing = 'perfect';
        } else if (swingProgress > 0.15 && swingProgress < 0.85) {
            powerMultiplier = 1.15;
            timing = 'good';
        } else {
            powerMultiplier = 0.75;
        }
        
        const basePower = player.power || 10;
        const finalPower = basePower * powerMultiplier;
        
        if (player.shotType === ShotType.SMASH) {
            this.ball.vx = hitDir.x * finalPower * 1.5;
            this.ball.vy = hitDir.y * finalPower * 0.8;
            this.ball.vz = finalPower * 0.3;
        } else if (player.shotType === ShotType.VOLLEY) {
            this.ball.vx = hitDir.x * finalPower * 1.2;
            this.ball.vy = hitDir.y * finalPower * 0.6;
            this.ball.vz = finalPower * 0.5;
        } else if (player.shotType === ShotType.SERVE) {
            this.ball.vx = hitDir.x * GameConfig.physics.serveSpeed;
            this.ball.vy = hitDir.y * GameConfig.physics.serveSpeed * 0.5;
            this.ball.vz = 11;
            this.ball.active = true;
            player.serveState = ServeState.COMPLETE;
            player.isServing = false;
            this.gameState = GameState.PLAYING;
            this.isPointActive = true;
        } else {
            this.ball.vx = hitDir.x * finalPower;
            this.ball.vy = hitDir.y * finalPower * 0.7;
            this.ball.vz = hitDir.z * finalPower * 0.8 + 2;
        }
        
        this.ball.spin = spin;
        this.ball.lastHitBy = player.side;
        this.ball.bounceCount = 0;
        this.ball.hitNet = false;
        
        this.soundSystem.playHit();
        player.finishSwing(timing);
        
        if (this.ball.active && this.gameState !== GameState.PLAYING) {
            this.gameState = GameState.PLAYING;
            this.isPointActive = true;
        }
    }

    checkBallLanding(ball) {
        if (this.ballLanded) return;
        
        this.ballLanded = true;
        
        const court = GameConfig.court;
        const landingSide = ball.x < court.x + court.width / 2 ? 1 : 2;
        const lastHitBy = ball.lastHitBy;
        
        if (ball.bounceCount === 1) {
            if (lastHitBy === landingSide) {
                this.pointWonBy(lastHitBy === 1 ? 2 : 1);
                return;
            }
            
            const inCourt = ball.x >= court.x && ball.x <= court.x + court.width &&
                          ball.y >= court.y && ball.y <= court.y + court.height;
            
            if (!inCourt) {
                this.pointWonBy(lastHitBy === 1 ? 2 : 1);
            }
        }
    }

    onBallOut(ball) {
        if (!this.isPointActive) return;
        
        const lastHitBy = ball.lastHitBy;
        this.pointWonBy(lastHitBy === 1 ? 2 : 1);
    }

    pointWonBy(player) {
        this.isPointActive = false;
        this.ball.active = false;
        
        this.scoreSystem.pointWonBy(player);
        
        this.soundSystem.playPoint();
        
        try {
            if (this.uiScene) {
                this.uiScene.showPointMessage(player);
            }
        } catch(e) {
            console.log('Show point message error:', e);
        }
        
        this.server = this.server === 1 ? 2 : 1;
        
        this.time.delayedCall(2500, () => {
            this.startPoint();
        });
    }

    startPoint() {
        this.player1.reset();
        this.player2.reset();
        this.ball.reset();
        
        this.ballLanded = false;
        this.isPointActive = false;
        this.firstServe = true;
        
        const court = GameConfig.court;
        
        if (this.server === 1) {
            this.ball.x = this.player1.x + 30;
            this.ball.y = this.player1.y;
            this.gameState = GameState.SERVING;
            
            try {
                if (this.uiScene) {
                    this.uiScene.showServeHint(true);
                }
            } catch(e) {
                console.log('Show serve hint error:', e);
            }
        } else {
            this.gameState = GameState.SERVING;
            this.ball.x = this.player2.x - 30;
            this.ball.y = this.player2.y;
            
            this.time.delayedCall(1500, () => {
                this.player2.startServe();
            });
        }
        
        this.ball.z = 0;
        this.ball.updateSpritePositions();
    }

    togglePause() {
        if (this.gameState === GameState.PAUSED) {
            this.gameState = this.ball.active ? GameState.PLAYING : GameState.SERVING;
            this.scene.resume();
            try {
                if (this.uiScene) {
                    this.uiScene.showPauseMenu(false);
                }
            } catch(e) {
                console.log('Hide pause menu error:', e);
            }
        } else {
            this.gameState = GameState.PAUSED;
            this.scene.pause();
            try {
                if (this.uiScene) {
                    this.uiScene.showPauseMenu(true);
                }
            } catch(e) {
                console.log('Show pause menu error:', e);
            }
        }
    }

    gameOver(winner) {
        this.gameState = GameState.GAME_END;
        this.soundSystem.playWin();
        
        try {
            if (this.uiScene) {
                this.uiScene.showGameOver(winner);
            }
        } catch(e) {
            console.log('Show game over error:', e);
        }
    }

    destroy() {
        this.tennisCourt.destroy();
        this.player1.destroy();
        this.player2.destroy();
        this.ball.destroy();
        this.inputSystem.destroy();
        this.hintText.destroy();
    }
}
