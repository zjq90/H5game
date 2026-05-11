class Weapon {
    constructor(scene, config = {}) {
        this.scene = scene;
        this.name = config.name || 'Weapon';
        this.type = config.type || 'basic';
        this.damage = config.damage || 10;
        this.fireRate = config.fireRate || 200;
        this.speed = config.speed || 500;
        this.color = config.color || GameConfig.COLORS.YELLOW;
        this.ammo = config.ammo || -1;
        this.maxAmmo = config.ammo || -1;
        this.unlimited = config.ammo === -1;
        this.isLaser = config.isLaser || false;
        this.isRocket = config.isRocket || false;
        this.explosive = config.explosive || false;
        
        this.lastFired = 0;
        this.level = 1;
        this.maxLevel = 5;
        
        this.bulletPool = new BulletPool(scene);
    }
    
    setLevel(level) {
        this.level = Math.min(level, this.maxLevel);
    }
    
    levelUp() {
        if (this.level < this.maxLevel) {
            this.level++;
            return true;
        }
        return false;
    }
    
    canFire() {
        const now = this.scene.time.now;
        if (now - this.lastFired < this.getFireRate()) return false;
        if (!this.unlimited && this.ammo <= 0) return false;
        return true;
    }
    
    getFireRate() {
        return this.fireRate * (1 - (this.level - 1) * 0.08);
    }
    
    getDamage() {
        return this.damage * (1 + (this.level - 1) * 0.2) * getPlayerDamageMultiplier();
    }
    
    getSpread() {
        return this.level >= 3 ? 15 * (this.level - 2) : 0;
    }
    
    fire(x, y, direction, angle = 0) {
        if (!this.canFire()) return null;
        
        this.lastFired = this.scene.time.now;
        if (!this.unlimited) this.ammo--;
        
        return this._fireImpl(x, y, direction, angle);
    }
    
    _fireImpl(x, y, direction, angle) {
        const config = {
            damage: this.getDamage(),
            speed: this.speed,
            color: this.color,
            isLaser: this.isLaser,
            isRocket: this.isRocket,
            explosive: this.explosive
        };
        
        const bullets = [];
        const spread = this.getSpread();
        
        if (spread > 0) {
            const bulletCount = this.level >= 5 ? 5 : (this.level >= 3 ? 3 : 1);
            const angleStep = spread / (bulletCount - 1);
            const startAngle = angle - spread / 2;
            
            for (let i = 0; i < bulletCount; i++) {
                const bullet = this.bulletPool.fireBullet(x, y, direction, config, startAngle + (i * angleStep));
                if (bullet) bullets.push(bullet);
            }
        } else {
            const bullet = this.bulletPool.fireBullet(x, y, direction, config, angle);
            if (bullet) bullets.push(bullet);
        }
        
        return bullets;
    }
    
    addAmmo(amount) {
        if (this.unlimited) return;
        this.ammo = Math.min(this.ammo + amount, this.maxAmmo);
    }
    
    hasAmmo() {
        return this.unlimited || this.ammo > 0;
    }
    
    reload() {
        this.ammo = this.maxAmmo;
    }
    
    getGroup() {
        return this.bulletPool.getGroup();
    }
    
    clearBullets() {
        this.bulletPool.clearAll();
    }
}
