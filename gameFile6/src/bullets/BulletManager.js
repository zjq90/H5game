import { Bullet } from './Bullet.js';

export class BulletManager {
    constructor(scene) {
        this.scene = scene;
        this.bullets = [];
    }

    createBullet(x, y, direction, damage = 1, owner = null) {
        const bullet = new Bullet(this.scene, x, y, direction, damage, owner);
        bullet.create();
        this.bullets.push(bullet);
        return bullet;
    }

    update(deltaTime, mapManager, tanks) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            const bullet = this.bullets[i];
            if (bullet.isActive) {
                bullet.update(deltaTime, mapManager, tanks);
            } else {
                this.bullets.splice(i, 1);
            }
        }
    }

    clearBullets() {
        for (const bullet of this.bullets) {
            bullet.destroy();
        }
        this.bullets = [];
    }

    getBullets() {
        return this.bullets;
    }
}
