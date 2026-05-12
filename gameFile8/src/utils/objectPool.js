class ObjectPool {
    constructor(scene, key, createCallback, size = 10) {
        this.scene = scene;
        this.key = key;
        this.createCallback = createCallback;
        this.pool = [];
        this.active = [];
        
        for (let i = 0; i < size; i++) {
            this.create();
        }
    }

    create() {
        const obj = this.createCallback(this.scene);
        obj.setActive(false);
        obj.setVisible(false);
        this.pool.push(obj);
        return obj;
    }

    get() {
        let obj = this.pool.pop();
        if (!obj) {
            obj = this.create();
        }
        obj.setActive(true);
        obj.setVisible(true);
        this.active.push(obj);
        return obj;
    }

    release(obj) {
        const index = this.active.indexOf(obj);
        if (index > -1) {
            this.active.splice(index, 1);
            obj.setActive(false);
            obj.setVisible(false);
            if (obj.body) {
                obj.body.enable = false;
            }
            this.pool.push(obj);
        }
    }

    releaseAll() {
        while (this.active.length > 0) {
            this.release(this.active[0]);
        }
    }

    getActive() {
        return this.active;
    }

    getActiveCount() {
        return this.active.length;
    }

    destroy() {
        this.releaseAll();
        this.pool.forEach(obj => obj.destroy());
        this.pool = [];
    }
}

class ParticlePool {
    constructor(scene, maxParticles = 50) {
        this.scene = scene;
        this.maxParticles = maxParticles;
        this.particles = [];
        
        this.init();
    }

    init() {
        for (let i = 0; i < this.maxParticles; i++) {
            const particle = this.scene.add.circle(0, 0, 3, 0xffffff);
            particle.setActive(false);
            particle.setVisible(false);
            this.particles.push(particle);
        }
    }

    emit(x, y, config = {}) {
        const count = config.count || 5;
        const color = config.color || 0xffff00;
        const size = config.size || 4;
        const speed = config.speed || 100;
        const life = config.life || 500;

        for (let i = 0; i < count; i++) {
            const particle = this.getInactive();
            if (particle) {
                this.activateParticle(particle, x, y, color, size, speed, life);
            }
        }
    }

    getInactive() {
        return this.particles.find(p => !p.active);
    }

    activateParticle(particle, x, y, color, size, speed, life) {
        particle.setPosition(x, y);
        particle.setFillStyle(color);
        particle.setDisplaySize(size, size);
        particle.setActive(true);
        particle.setVisible(true);

        const angle = Math.random() * Math.PI * 2;
        const velocityX = Math.cos(angle) * speed * (0.5 + Math.random() * 0.5);
        const velocityY = Math.sin(angle) * speed * (0.5 + Math.random() * 0.5);

        particle.vx = velocityX;
        particle.vy = velocityY;
        particle.life = life;
        particle.maxLife = life;
    }

    update(delta) {
        this.particles.forEach(particle => {
            if (particle.active) {
                particle.x += particle.vx * delta / 1000;
                particle.y += particle.vy * delta / 1000;
                particle.vy += 200 * delta / 1000;
                particle.life -= delta;
                
                const alpha = particle.life / particle.maxLife;
                particle.setAlpha(alpha);

                if (particle.life <= 0) {
                    particle.setActive(false);
                    particle.setVisible(false);
                }
            }
        });
    }

    destroy() {
        this.particles.forEach(p => p.destroy());
        this.particles = [];
    }
}