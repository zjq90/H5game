class Game {
    constructor() {
        this.canvas = null;
        this.gameState = null;
        this.physicsEngine = null;
        this.keplerValidator = null;
        this.audioSystem = null;
        this.uiController = null;
        this.inputHandler = null;
        this.renderer = null;
        
        this.lastTime = 0;
        this.deltaTime = 0;
        this.isRunning = false;
        this.animationId = null;
        this.collisionCooldown = 0;
    }

    init() {
        this.canvas = document.getElementById('game-canvas');
        if (!this.canvas) {
            console.error('找不到 Canvas 元素');
            return;
        }

        this.gameState = new GameState();
        this.physicsEngine = new PhysicsEngine(this.gameState);
        this.keplerValidator = new KeplerValidator(this.physicsEngine);
        this.audioSystem = new AudioSystem();
        this.renderer = new Renderer(this.canvas, this.gameState);
        this.uiController = new UIController(this, this.audioSystem);
        this.inputHandler = new InputHandler(this.canvas, this, this.uiController, this.audioSystem);

        this.createSolarSystemDemo();
        this.startGameLoop();

        console.log('🌌 天文轨道模拟器已初始化');
    }

    createSolarSystemDemo() {
        const centerX = 0;
        const centerY = 0;

        const sun = new Planet(centerX, centerY, 100, new Vector2D(0, 0), '太阳');
        sun.isFixed = true;
        sun.color = 'hsl(45, 100%, 60%)';
        this.gameState.addPlanet(sun);

        const planets = [
            { distance: 180, mass: 5, velocityScale: 1.0, color: 'hsl(35, 80%, 70%)', name: '水星' },
            { distance: 260, mass: 8, velocityScale: 1.0, color: 'hsl(30, 60%, 60%)', name: '金星' },
            { distance: 360, mass: 10, velocityScale: 1.0, color: 'hsl(210, 70%, 55%)', name: '地球' },
            { distance: 460, mass: 7, velocityScale: 1.0, color: 'hsl(15, 75%, 60%)', name: '火星' },
            { distance: 600, mass: 40, velocityScale: 0.98, color: 'hsl(35, 70%, 70%)', name: '木星' },
            { distance: 750, mass: 30, velocityScale: 0.98, color: 'hsl(45, 60%, 75%)', name: '土星' }
        ];

        planets.forEach((p, index) => {
            const angle = (index / planets.length) * Math.PI * 2;
            const x = centerX + Math.cos(angle) * p.distance;
            const y = centerY + Math.sin(angle) * p.distance;

            const orbitalSpeed = this.physicsEngine.calculateOrbitalVelocity(sun.mass, p.distance);
            const velocityX = -Math.sin(angle) * orbitalSpeed * p.velocityScale;
            const velocityY = Math.cos(angle) * orbitalSpeed * p.velocityScale;

            const planet = new Planet(x, y, p.mass, new Vector2D(velocityX, velocityY), p.name);
            planet.color = p.color;
            this.gameState.addPlanet(planet);
            
            console.log(`🪐 ${p.name}: 距离=${p.distance}, 速度=${(orbitalSpeed * p.velocityScale).toFixed(2)}`);
        });
    }

    startGameLoop() {
        this.isRunning = true;
        this.lastTime = performance.now();
        this.gameLoop();
    }

    stopGameLoop() {
        this.isRunning = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    gameLoop() {
        if (!this.isRunning) return;

        const currentTime = performance.now();
        this.deltaTime = (currentTime - this.lastTime) / 1000;
        this.lastTime = currentTime;

        this.update(this.deltaTime);
        this.render();

        this.animationId = requestAnimationFrame(() => this.gameLoop());
    }

    update(dt) {
        if (this.gameState.isPaused || this.gameState.isCollided) {
            return;
        }

        const maxDt = 0.05;
        const clampedDt = Math.min(dt, maxDt);

        if (this.collisionCooldown > 0) {
            this.collisionCooldown -= clampedDt;
        }

        const collisionResult = this.physicsEngine.update(clampedDt);

        if (collisionResult.collided && this.collisionCooldown <= 0) {
            this.handleCollision(collisionResult.planetA, collisionResult.planetB);
            this.collisionCooldown = 0.5;
        }

        this.validateOrbits();
        this.uiController.updateDisplay();
    }

    render() {
        this.renderer.render();
    }

    handleCollision(planetA, planetB) {
        this.gameState.isCollided = true;
        
        this.audioSystem.playPlanetSound(planetA, 'collide');
        
        this.uiController.showCollisionOverlay();
        
        console.log(`💥 碰撞: ${planetA.name} 与 ${planetB.name}`);
    }

    validateOrbits() {
        const planets = this.gameState.planets;

        if (planets.length < 2) {
            this.uiController.setKeplerStatus('需要至少2个天体');
            return;
        }

        const centralMass = planets.reduce((max, p) => 
            p.mass > max.mass ? p : max, planets[0]);

        let stableCount = 0;
        let totalCount = 0;

        planets.forEach(planet => {
            if (planet === centralMass) return;
            totalCount++;

            const validation = this.keplerValidator.validateKeplerLaws(planet, centralMass);
            const stability = this.keplerValidator.getOrbitStability(planet, centralMass);

            if (stability.stable) {
                stableCount++;
            }
        });

        if (totalCount === 0) {
            this.uiController.setKeplerStatus('无轨道天体');
        } else if (stableCount === totalCount) {
            this.uiController.setKeplerStatus('✓ 全部轨道稳定');
        } else if (stableCount > 0) {
            this.uiController.setKeplerStatus(`部分稳定 (${stableCount}/${totalCount})`);
        } else {
            this.uiController.setKeplerStatus('⚠ 轨道不稳定');
        }
    }

    addPlanetFromParams() {
        const params = this.uiController.getPlanetParams();
        
        const centerX = (this.canvas.width / 2) / this.gameState.camera.zoom - this.gameState.camera.offset.x;
        const centerY = (this.canvas.height / 2) / this.gameState.camera.zoom - this.gameState.camera.offset.y;

        this.addPlanetAt(centerX + 200, centerY, params);
    }

    addPlanetAtPosition(worldX, worldY) {
        const params = this.uiController.getPlanetParams();
        this.addPlanetAt(worldX, worldY, params);
    }

    addPlanetAt(x, y, params) {
        const planets = this.gameState.planets;

        let velocity = new Vector2D(0, 0);

        if (planets.length > 0) {
            const centralBody = this.findLargestMassPlanet(planets);
            if (centralBody) {
                const newPos = new Vector2D(x, y);
                const distance = Vector2D.dist(newPos, centralBody.position);
                
                if (distance > 50) {
                    const toNew = Vector2D.sub(newPos, centralBody.position);
                    
                    const direction = new Vector2D(-toNew.y, toNew.x);
                    direction.normalize();

                    const orbitalSpeed = this.physicsEngine.calculateOrbitalVelocity(
                        centralBody.mass,
                        distance
                    );

                    const scaledSpeed = orbitalSpeed * (params.velocity / 50);
                    velocity = Vector2D.mul(direction, scaledSpeed);
                }
            }
        }

        if (params.inclination !== 0) {
            const angleRad = (params.inclination * Math.PI) / 180;
            velocity.rotate(angleRad * 0.1);
        }

        const planet = new Planet(x, y, params.mass, velocity);
        planet.inclination = params.inclination;

        this.gameState.addPlanet(planet);
        this.keplerValidator.clearHistory();
        
        this.audioSystem.playPlanetSound(planet, 'add');

        console.log(`🌍 添加行星: ${planet.name}, 质量: ${planet.mass}, 速度: ${velocity.mag().toFixed(2)}`);

        return planet;
    }

    findLargestMassPlanet(planets) {
        if (planets.length === 0) return null;

        let largest = planets[0];
        planets.forEach(planet => {
            if (planet.mass > largest.mass) {
                largest = planet;
            }
        });

        return largest;
    }

    clearTrails() {
        this.gameState.clearAllTrails();
        this.keplerValidator.clearHistory();
        console.log('✨ 轨迹已清除');
    }

    togglePause() {
        return this.gameState.togglePause();
    }

    reset() {
        this.gameState.reset();
        this.keplerValidator.clearHistory();
        this.createSolarSystemDemo();
        this.uiController.resetTimeSlider();
        console.log('🔄 游戏已重置');
    }

    getWorldPosition(screenX, screenY) {
        return this.gameState.screenToWorld(screenX, screenY);
    }
}