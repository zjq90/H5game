class GameScene {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.resize();
        
        this.table = null;
        this.balls = [];
        this.cue = null;
        this.ai = new AI('amateur');
        
        this.currentPlayer = 1;
        this.playerBallType = [null, null];
        this.isPlayerTurn = true;
        this.gameOver = false;
        this.winner = null;
        
        this.isDragging = false;
        this.dragStartX = 0;
        this.dragStartY = 0;
        
        this.spinX = 0;
        this.spinY = 0;
        
        this.cameraX = 0;
        this.cameraY = 0;
        this.cameraMode = 'full';
        this.cameraTarget = null;
        
        this.showAimLine = true;
        this.history = [];
        this.pottedThisTurn = [];
        this.cueBallPotted = false;
        
        this.hitEffect = null;
        this.goalEffect = null;
        this.slowMotion = false;
        this.timeScale = 1;
        
        this.setupInput();
        this.initGame();
    }

    resize() {
        const container = this.canvas.parentElement;
        this.canvas.width = container.clientWidth;
        this.canvas.height = container.clientHeight;
    }

    initGame() {
        const tableWidth = Math.min(this.canvas.width - 100, 800);
        const tableHeight = tableWidth * 0.5;
        const tableX = (this.canvas.width - tableWidth) / 2;
        const tableY = (this.canvas.height - tableHeight) / 2;
        
        this.table = new Table(tableX, tableY, tableWidth, tableHeight);
        this.cue = new Cue();
        this.createBalls();
        audioManager.init();
    }

    createBalls() {
        this.balls = [];
        const playArea = this.table.getPlayArea();
        const startX = playArea.left + (playArea.right - playArea.left) * 0.25;
        const startY = playArea.top + (playArea.bottom - playArea.top) / 2;
        
        const cueBall = new Ball(startX, startY, 0, '#FFFFFF');
        cueBall.isMoving = false;
        this.balls.push(cueBall);
        
        const rackX = playArea.left + (playArea.right - playArea.left) * 0.75;
        const rackY = playArea.top + (playArea.bottom - playArea.top) / 2;
        const ballDiameter = Physics.BALL_RADIUS * 2 + 0.5;
        
        const ballOrder = [
            [1],
            [9, 2],
            [10, 8, 3],
            [11, 4, 12, 5],
            [6, 13, 7, 14, 15]
        ];
        
        const colors = {
            1: '#FFFF00', 2: '#0000FF', 3: '#FF0000', 4: '#800080', 5: '#FFA500',
            6: '#008000', 7: '#8B0000', 8: '#000000', 9: '#FFFF00', 10: '#0000FF',
            11: '#FF0000', 12: '#800080', 13: '#FFA500', 14: '#008000', 15: '#8B0000'
        };
        
        for (let row = 0; row < ballOrder.length; row++) {
            for (let col = 0; col < ballOrder[row].length; col++) {
                const x = rackX + row * ballDiameter * 0.8660254;
                const y = rackY + (col - (ballOrder[row].length - 1) / 2) * ballDiameter;
                const ball = new Ball(x, y, ballOrder[row][col], colors[ballOrder[row][col]]);
                ball.isMoving = false;
                this.balls.push(ball);
            }
        }
        
        this.resolveInitialOverlaps();
    }
    
    resolveInitialOverlaps() {
        const maxIterations = 10;
        const separationAmount = 0.5;
        
        for (let iter = 0; iter < maxIterations; iter++) {
            let hasOverlap = false;
            
            for (let i = 0; i < this.balls.length; i++) {
                for (let j = i + 1; j < this.balls.length; j++) {
                    const b1 = this.balls[i];
                    const b2 = this.balls[j];
                    
                    const dx = b2.x - b1.x;
                    const dy = b2.y - b1.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const minDist = Physics.BALL_RADIUS * 2;
                    
                    if (dist < minDist && dist > 0) {
                        hasOverlap = true;
                        const overlap = minDist - dist;
                        const nx = dx / dist;
                        const ny = dy / dist;
                        
                        b1.x -= overlap * nx * separationAmount;
                        b1.y -= overlap * ny * separationAmount;
                        b2.x += overlap * nx * separationAmount;
                        b2.y += overlap * ny * separationAmount;
                    }
                }
            }
            
            if (!hasOverlap) break;
        }
    }

    setupInput() {
        this.canvas.addEventListener('mousedown', (e) => this.onMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.onMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.onMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => {
            e.preventDefault();
            this.toggleCameraMode();
        });
        
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && this.isPlayerTurn && !Physics.areAnyBallsMoving(this.balls)) {
                this.shoot();
            }
        });

        this.setupSpinControl();
    }

    setupSpinControl() {
        const spinCanvas = document.getElementById('spin-canvas');
        if (!spinCanvas) return;
        
        const ctx = spinCanvas.getContext('2d');
        let isDragging = false;

        const drawSpin = () => {
            ctx.clearRect(0, 0, 100, 100);
            ctx.beginPath();
            ctx.arc(50, 50, 45, 0, Math.PI * 2);
            ctx.fillStyle = '#f5f5f5';
            ctx.fill();
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.stroke();
            
            ctx.beginPath();
            ctx.arc(50 + this.spinX * 30, 50 + this.spinY * 30, 8, 0, Math.PI * 2);
            ctx.fillStyle = '#ff4444';
            ctx.fill();
            
            document.getElementById('spin-vertical').textContent = -Math.round(this.spinY * 100);
            document.getElementById('spin-horizontal').textContent = Math.round(this.spinX * 100);
        };

        spinCanvas.addEventListener('mousedown', (e) => {
            isDragging = true;
            this.updateSpin(e);
            drawSpin();
        });

        spinCanvas.addEventListener('mousemove', (e) => {
            if (isDragging) {
                this.updateSpin(e);
                drawSpin();
            }
        });

        spinCanvas.addEventListener('mouseup', () => isDragging = false);
        spinCanvas.addEventListener('mouseleave', () => isDragging = false);
        
        drawSpin();
    }

    updateSpin(e) {
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left - 50;
        const y = e.clientY - rect.top - 50;
        const distance = Math.sqrt(x * x + y * y);
        
        if (distance > 35) {
            const angle = Math.atan2(y, x);
            this.spinX = Math.cos(angle) * 35 / 30;
            this.spinY = Math.sin(angle) * 35 / 30;
        } else {
            this.spinX = x / 30;
            this.spinY = y / 30;
        }
    }

    onMouseDown(e) {
        if (!this.isPlayerTurn || this.gameOver) return;
        if (Physics.areAnyBallsMoving(this.balls)) return;
        
        const rect = this.canvas.getBoundingClientRect();
        this.dragStartX = e.clientX - rect.left;
        this.dragStartY = e.clientY - rect.top;
        this.isDragging = true;
        this.cue.isAiming = true;
    }

    onMouseMove(e) {
        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;
        
        const cueBall = this.balls.find(b => b.isCueBall() && !b.isPotted);
        if (cueBall) {
            this.cue.setAngleFromMouse(cueBall.x, cueBall.y, mouseX, mouseY);
            
            if (this.isDragging) {
                const dx = mouseX - this.dragStartX;
                const dy = mouseY - this.dragStartY;
                const distance = Math.sqrt(dx * dx + dy * dy);
                this.cue.setPowerFromDistance(distance);
                this.updatePowerUI();
            }
        }
    }

    onMouseUp(e) {
        if (!this.isDragging) return;
        this.isDragging = false;
        this.cue.isAiming = false;
        
        if (this.cue.power > 1) {
            this.shoot();
        }
    }

    shoot() {
        const cueBall = this.balls.find(b => b.isCueBall() && !b.isPotted);
        if (!cueBall) return;
        
        this.saveState();
        
        this.cue.shoot(cueBall, this.spinX * 3, this.spinY * 3);
        this.cue.visible = false;
        this.pottedThisTurn = [];
        this.cueBallPotted = false;
        
        this.showHitEffect(cueBall.x, cueBall.y);
        audioManager.playCueHit();
        
        setTimeout(() => {
            this.checkTurnResult();
        }, 100);
    }

    updatePowerUI() {
        const powerFill = document.getElementById('power-fill');
        if (powerFill) {
            const percent = (this.cue.power / this.cue.maxPower) * 100;
            powerFill.style.width = percent + '%';
        }
    }

    showHitEffect(x, y) {
        this.hitEffect = { x, y, time: 0 };
    }

    showGoalEffect() {
        this.goalEffect = { time: 0 };
        this.slowMotion = true;
        this.timeScale = 0.3;
        audioManager.playGoal();
        
        const goalOverlay = document.createElement('div');
        goalOverlay.id = 'goal-overlay';
        goalOverlay.textContent = 'GOAL!';
        goalOverlay.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            font-size: 72px;
            font-weight: bold;
            color: #FFD700;
            text-shadow: 0 0 30px rgba(255, 215, 0, 0.8), 0 0 60px rgba(255, 215, 0, 0.4);
            z-index: 1000;
            animation: goalAnim 2s ease-out forwards;
        `;
        document.body.appendChild(goalOverlay);
        
        setTimeout(() => {
            if (goalOverlay.parentNode) {
                goalOverlay.parentNode.removeChild(goalOverlay);
            }
            this.slowMotion = false;
            this.timeScale = 1;
            this.goalEffect = null;
        }, 2000);
    }

    saveState() {
        this.history.push({
            balls: this.balls.map(b => ({
                x: b.x, y: b.y, vx: b.vx, vy: b.vy,
                isPotted: b.isPotted, number: b.number
            })),
            currentPlayer: this.currentPlayer,
            playerBallType: [...this.playerBallType]
        });
        if (this.history.length > 10) this.history.shift();
    }

    undo() {
        if (this.history.length === 0) return;
        const state = this.history.pop();
        
        for (let i = 0; i < this.balls.length; i++) {
            const ballState = state.balls.find(b => b.number === this.balls[i].number);
            if (ballState) {
                this.balls[i].x = ballState.x;
                this.balls[i].y = ballState.y;
                this.balls[i].vx = ballState.vx;
                this.balls[i].vy = ballState.vy;
                this.balls[i].isPotted = ballState.isPotted;
            }
        }
        
        this.currentPlayer = state.currentPlayer;
        this.playerBallType = state.playerBallType;
        this.isPlayerTurn = this.currentPlayer === 1;
        this.cue.visible = true;
        this.updateUI();
    }

    retake() {
        const cueBall = this.balls.find(b => b.isCueBall());
        if (cueBall) {
            const playArea = this.table.getPlayArea();
            cueBall.reset(
                playArea.left + (playArea.right - playArea.left) * 0.25,
                playArea.top + (playArea.bottom - playArea.top) / 2
            );
        }
        this.cue.visible = true;
    }

    toggleCameraMode() {
        this.cameraMode = this.cameraMode === 'full' ? 'follow' : 'full';
    }

    updateCamera() {
        if (this.cameraMode === 'follow') {
            const movingBall = this.balls.find(b => b.isMoving && !b.isPotted);
            if (movingBall) {
                this.cameraTarget = movingBall;
            }
            
            if (this.cameraTarget) {
                const targetX = this.canvas.width / 2 - this.cameraTarget.x;
                const targetY = this.canvas.height / 2 - this.cameraTarget.y;
                this.cameraX += (targetX - this.cameraX) * 0.1;
                this.cameraY += (targetY - this.cameraY) * 0.1;
            }
        } else {
            this.cameraX += (0 - this.cameraX) * 0.1;
            this.cameraY += (0 - this.cameraY) * 0.1;
        }
    }

    checkTurnResult() {
        const checkInterval = setInterval(() => {
            if (!Physics.areAnyBallsMoving(this.balls)) {
                clearInterval(checkInterval);
                this.processTurnResult();
            }
        }, 100);
    }

    processTurnResult() {
        const cueBall = this.balls.find(b => b.isCueBall());
        
        if (cueBall.isPotted) {
            this.cueBallPotted = true;
            cueBall.isPotted = false;
            this.retake();
            audioManager.playPocket();
        }
        
        const eightBall = this.balls.find(b => b.isEightBall());
        if (eightBall.isPotted) {
            const currentPlayerIdx = this.currentPlayer - 1;
            const playerType = this.playerBallType[currentPlayerIdx];
            const allPotted = this.playerBallType.every(type => {
                if (!type) return true;
                return this.balls.every(b => {
                    if ((type === 'solid' && b.isSolid()) ||
                        (type === 'striped' && b.isStriped())) {
                        return b.isPotted;
                    }
                    return true;
                });
            });
            
            if (allPotted && playerType) {
                this.gameOver = true;
                this.winner = this.currentPlayer;
                audioManager.playWin();
                this.showGameOver();
            } else {
                this.gameOver = true;
                this.winner = this.currentPlayer === 1 ? 2 : 1;
                this.showGameOver();
            }
            return;
        }
        
        let ballPotted = false;
        for (const ball of this.balls) {
            if (ball.isPotted && !ball.isCueBall() && !this.pottedThisTurn.includes(ball.number)) {
                ballPotted = true;
                this.pottedThisTurn.push(ball.number);
                audioManager.playPocket();
                this.showGoalEffect();
                
                const currentPlayerIdx = this.currentPlayer - 1;
                if (this.playerBallType[currentPlayerIdx] === null) {
                    if (ball.isSolid()) {
                        this.playerBallType[currentPlayerIdx] = 'solid';
                        this.playerBallType[1 - currentPlayerIdx] = 'striped';
                    } else if (ball.isStriped()) {
                        this.playerBallType[currentPlayerIdx] = 'striped';
                        this.playerBallType[1 - currentPlayerIdx] = 'solid';
                    }
                }
            }
        }
        
        if (!ballPotted || this.cueBallPotted) {
            this.currentPlayer = this.currentPlayer === 1 ? 2 : 1;
            this.isPlayerTurn = this.currentPlayer === 1;
        }
        
        this.cue.visible = true;
        this.cue.power = 0;
        this.updatePowerUI();
        this.updateUI();
        
        if (!this.isPlayerTurn && !this.gameOver) {
            setTimeout(() => this.aiTurn(), 500);
        }
    }

    async aiTurn() {
        const cueBall = this.balls.find(b => b.isCueBall() && !b.isPotted);
        if (!cueBall) return;
        
        await this.ai.takeTurn(
            cueBall, 
            this.balls, 
            this.table.getPlayArea(),
            this.playerBallType[1],
            (shot) => {
                this.cue.angle = shot.angle + Math.PI;
                this.cue.power = shot.power;
                this.spinX = shot.spinX;
                this.spinY = shot.spinY;
                
                setTimeout(() => {
                    this.shoot();
                }, 300);
            }
        );
    }

    updateUI() {
        const playerEl = document.getElementById('current-player');
        if (playerEl) {
            const typeText = this.playerBallType[this.currentPlayer - 1] === 'solid' ? 
                '全色球' : this.playerBallType[this.currentPlayer - 1] === 'striped' ? '花色球' : '未定';
            playerEl.textContent = `当前玩家: ${this.currentPlayer === 1 ? '玩家' : 'AI'} (${typeText})`;
        }
        
        const remainingEl = document.getElementById('remaining-balls');
        if (remainingEl) {
            const count = this.balls.filter(b => !b.isPotted && !b.isCueBall()).length;
            remainingEl.textContent = `剩余球数: ${count}`;
        }
        
        const ballTypeEl = document.getElementById('ball-type');
        if (ballTypeEl) {
            const playerType = this.playerBallType[0];
            const typeText = playerType === 'solid' ? '全色球' : playerType === 'striped' ? '花色球' : '未定';
            ballTypeEl.textContent = `球型: ${typeText}`;
        }
    }

    showGameOver() {
        const modal = document.getElementById('game-over-modal');
        const winnerText = document.getElementById('winner-text');
        const message = document.getElementById('winner-message');
        
        if (modal && winnerText && message) {
            modal.style.display = 'flex';
            winnerText.textContent = this.winner === 1 ? '你赢了!' : 'AI赢了!';
            message.textContent = this.winner === 1 ? '恭喜你获得胜利!' : '再接再厉!';
        }
    }

    update() {
        if (this.gameOver) return;
        
        const iterations = 4;
        
        for (let iter = 0; iter < iterations; iter++) {
            for (const ball of this.balls) {
                if (!ball.isPotted && ball.isMoving) {
                    this.updateBallPartial(ball, 1 / iterations);
                }
            }
            
            for (let i = 0; i < this.balls.length; i++) {
                for (let j = i + 1; j < this.balls.length; j++) {
                    if (Physics.checkBallCollision(this.balls[i], this.balls[j])) {
                        audioManager.playHit(0.2);
                    }
                }
            }
            
            for (const ball of this.balls) {
                if (!ball.isPotted) {
                    Physics.checkWallCollision(ball, this.table.getPlayArea());
                }
            }
        }
        
        for (const ball of this.balls) {
            if (!ball.isPotted && Physics.checkPocket(ball, this.table.pockets)) {
            }
        }
        
        this.updateCamera();
        
        if (this.hitEffect) {
            this.hitEffect.time++;
            if (this.hitEffect.time > 15) {
                this.hitEffect = null;
            }
        }
        
        this.updateUI();
    }
    
    updateBallPartial(ball, fraction) {
        if (ball.isPotted) return;
        
        const friction = Math.pow(Physics.FRICTION, fraction);
        
        ball.vx *= friction;
        ball.vy *= friction;
        
        if (ball.spinX !== 0 || ball.spinY !== 0) {
            ball.vx += ball.spinX * Physics.SPIN_FACTOR * 0.1 * fraction;
            ball.vy += ball.spinY * Physics.SPIN_FACTOR * 0.1 * fraction;
            ball.spinX *= Math.pow(0.99, fraction);
            ball.spinY *= Math.pow(0.99, fraction);
        }
        
        ball.x += ball.vx * fraction;
        ball.y += ball.vy * fraction;
        
        const speed = Math.sqrt(ball.vx * ball.vx + ball.vy * ball.vy);
        if (speed < Physics.MIN_VELOCITY) {
            ball.vx = 0;
            ball.vy = 0;
            ball.isMoving = false;
        }
    }

    draw() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.fillStyle = '#0a0a15';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.ctx.save();
        this.ctx.translate(this.cameraX, this.cameraY);
        
        this.table.draw(this.ctx);
        
        const cueBall = this.balls.find(b => b.isCueBall() && !b.isPotted);
        if (cueBall && this.showAimLine) {
            this.cue.drawAimLine(this.ctx, cueBall.x, cueBall.y, this.table.getPlayArea(), this.balls);
        }
        
        for (const ball of this.balls) {
            ball.draw(this.ctx);
        }
        
        if (cueBall && this.cue.visible && this.isPlayerTurn) {
            this.cue.draw(this.ctx, cueBall.x, cueBall.y);
        }
        
        if (this.hitEffect) {
            const alpha = 1 - this.hitEffect.time / 15;
            const radius = 20 + this.hitEffect.time * 3;
            const gradient = this.ctx.createRadialGradient(
                this.hitEffect.x, this.hitEffect.y, 0,
                this.hitEffect.x, this.hitEffect.y, radius
            );
            gradient.addColorStop(0, `rgba(255, 255, 255, ${alpha})`);
            gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
            this.ctx.beginPath();
            this.ctx.arc(this.hitEffect.x, this.hitEffect.y, radius, 0, Math.PI * 2);
            this.ctx.fillStyle = gradient;
            this.ctx.fill();
        }
        
        this.ctx.restore();
    }

    gameLoop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.gameLoop());
    }

    start() {
        this.gameLoop();
        this.updateUI();
    }

    restart() {
        this.currentPlayer = 1;
        this.playerBallType = [null, null];
        this.isPlayerTurn = true;
        this.gameOver = false;
        this.winner = null;
        this.history = [];
        this.pottedThisTurn = [];
        this.cueBallPotted = false;
        this.cameraMode = 'full';
        
        const modal = document.getElementById('game-over-modal');
        if (modal) modal.style.display = 'none';
        
        this.createBalls();
        this.cue.visible = true;
        this.cue.power = 0;
        this.updatePowerUI();
        this.updateUI();
    }
}
