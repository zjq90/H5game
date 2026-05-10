class Tower {
    constructor(type, gridX, gridY, map) {
        const towerType = TOWER_TYPES[type];
        if (!towerType) {
            throw new Error(`Unknown tower type: ${type}`);
        }

        this.type = type;
        this.gridX = gridX;
        this.gridY = gridY;
        this.map = map;

        const center = map.getTileCenter(gridX, gridY);
        this.x = center.x;
        this.y = center.y;

        this.name = towerType.name;
        this.icon = towerType.icon;
        this.color = towerType.color;
        this.projectileColor = towerType.projectileColor;
        this.splashRadius = towerType.splashRadius || 0;
        this.homing = towerType.homing || false;
        this.pierce = towerType.pierce || false;
        this.targetHighestHP = towerType.targetHighestHP || false;
        this.slowFactor = towerType.slowFactor || 1;
        this.slowDuration = towerType.slowDuration || 0;

        this.level = 0;
        this.totalSpent = towerType.cost;
        this.maxLevel = towerType.upgrades.length;

        this.damage = towerType.damage;
        this.range = towerType.range;
        this.fireRate = towerType.fireRate;
        this.projectileSpeed = towerType.projectileSpeed;
        this.upgradeCost = towerType.upgrades[0] ? towerType.upgrades[0].cost : 0;

        this.lastFireTime = 0;
        this.target = null;
        this.rotation = 0;
        this.projectiles = [];
        this.laserTarget = null;
    }

    getStats() {
        return {
            name: this.name,
            level: this.level + 1,
            maxLevel: this.maxLevel,
            damage: this.damage,
            range: this.range,
            fireRate: this.fireRate,
            splashRadius: this.splashRadius,
            totalSpent: this.totalSpent,
            sellValue: Math.floor(this.totalSpent * 0.6),
            upgradeCost: this.upgradeCost,
            canUpgrade: this.level < this.maxLevel,
        };
    }

    canUpgrade() {
        return this.level < this.maxLevel;
    }

    upgrade() {
        if (!this.canUpgrade()) return false;

        const towerType = TOWER_TYPES[this.type];
        const upgradeData = towerType.upgrades[this.level];

        if (!upgradeData) return false;

        this.level++;
        this.totalSpent += upgradeData.cost;

        if (upgradeData.damage !== undefined) this.damage = upgradeData.damage;
        if (upgradeData.range !== undefined) this.range = upgradeData.range;
        if (upgradeData.fireRate !== undefined) this.fireRate = upgradeData.fireRate;
        if (upgradeData.splashRadius !== undefined) this.splashRadius = upgradeData.splashRadius;
        if (upgradeData.slowFactor !== undefined) this.slowFactor = upgradeData.slowFactor;
        if (upgradeData.slowDuration !== undefined) this.slowDuration = upgradeData.slowDuration;

        if (this.level < this.maxLevel) {
            this.upgradeCost = towerType.upgrades[this.level].cost;
        } else {
            this.upgradeCost = 0;
        }

        return true;
    }

    findTarget(enemies) {
        if (enemies.length === 0) {
            this.target = null;
            return null;
        }

        const inRange = enemies.filter(e => {
            const dist = Util.distance(this.x, this.y, e.x, e.y);
            return dist <= this.range;
        });

        if (inRange.length === 0) {
            this.target = null;
            return null;
        }

        if (this.targetHighestHP) {
            inRange.sort((a, b) => b.hp - a.hp);
        } else {
            inRange.sort((a, b) => b.pathIndex - a.pathIndex);
        }

        this.target = inRange[0];
        return this.target;
    }

    update(currentTime, enemies, game) {
        if (this.pierce) {
            this.updateLaser(currentTime, enemies, game);
            return;
        }

        const target = this.findTarget(enemies);

        if (target) {
            const angle = Math.atan2(target.y - this.y, target.x - this.x);
            this.rotation = angle;

            if (currentTime - this.lastFireTime >= this.fireRate) {
                this.fire(target, game);
                this.lastFireTime = currentTime;
            }
        }

        this.updateProjectiles(enemies, game);
    }

    updateLaser(currentTime, enemies, game) {
        if (this.laserTarget && enemies.includes(this.laserTarget)) {
            const dist = Util.distance(this.x, this.y, this.laserTarget.x, this.laserTarget.y);
            if (dist > this.range || this.laserTarget.hp <= 0) {
                this.laserTarget = null;
            }
        }

        if (!this.laserTarget) {
            const target = this.findTarget(enemies);
            if (target) {
                this.laserTarget = target;
            }
        }

        if (this.laserTarget && currentTime - this.lastFireTime >= this.fireRate) {
            const hitTargets = enemies.filter(e => {
                const dist = this.distanceToLine(this.laserTarget, e);
                return dist <= 15;
            });

            hitTargets.forEach(target => {
                const actualDamage = this.calculateDamage(target);
                target.takeDamage(actualDamage, game);
            });

            this.lastFireTime = currentTime;
        }

        if (this.laserTarget) {
            const angle = Math.atan2(this.laserTarget.y - this.y, this.laserTarget.x - this.x);
            this.rotation = angle;
        }
    }

    distanceToLine(target, other) {
        const A = this.x;
        const B = this.y;
        const C = target.x;
        const D = target.y;
        const E = other.x;
        const F = other.y;

        const px = D - B;
        const py = A - C;
        const temp = A * D - B * C;
        return Math.abs(px * E + py * F + temp) / Math.sqrt(px * px + py * py);
    }

    calculateDamage(enemy) {
        let damage = this.damage;
        if (enemy.armor) {
            damage = damage * (1 - enemy.armor);
        }
        return Math.max(1, damage);
    }

    fire(target, game) {
        const projectile = new Projectile({
            x: this.x,
            y: this.y,
            target: target,
            damage: this.damage,
            speed: this.projectileSpeed,
            color: this.projectileColor,
            splashRadius: this.splashRadius,
            homing: this.homing,
            slowFactor: this.slowFactor,
            slowDuration: this.slowDuration,
            pierce: this.pierce,
            sourceTower: this,
        });

        this.projectiles.push(projectile);
        game.audio.playSound('shoot');
    }

    updateProjectiles(enemies, game) {
        for (let i = this.projectiles.length - 1; i >= 0; i--) {
            const proj = this.projectiles[i];
            proj.update(game);

            if (proj.expired) {
                if (proj.hit && proj.target) {
                    const actualDamage = this.calculateDamage(proj.target);
                    proj.target.takeDamage(actualDamage, game);

                    if (proj.slowDuration > 0) {
                        proj.target.applySlow(proj.slowFactor, proj.slowDuration);
                    }

                    if (proj.splashRadius > 0) {
                        enemies.forEach(e => {
                            if (e !== proj.target) {
                                const dist = Util.distance(proj.x, proj.y, e.x, e.y);
                                if (dist <= proj.splashRadius) {
                                    const splashDamage = actualDamage * 0.5;
                                    e.takeDamage(splashDamage, game);
                                }
                            }
                        });
                    }
                }
                this.projectiles.splice(i, 1);
            }
        }
    }

    render(ctx, isSelected = false) {
        if (isSelected) {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.range, 0, Math.PI * 2);
            ctx.fillStyle = COLORS.RANGE;
            ctx.fill();
            ctx.strokeStyle = '#00cec9';
            ctx.lineWidth = 2;
            ctx.stroke();
        }

        if (this.pierce && this.laserTarget) {
            ctx.beginPath();
            ctx.moveTo(this.x, this.y);
            ctx.lineTo(this.laserTarget.x, this.laserTarget.y);
            ctx.strokeStyle = this.projectileColor;
            ctx.lineWidth = 3;
            ctx.shadowColor = this.projectileColor;
            ctx.shadowBlur = 10;
            ctx.stroke();
            ctx.shadowBlur = 0;
            ctx.lineWidth = 1;
        }

        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        ctx.beginPath();
        ctx.arc(0, 0, 14, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = '#333';
        ctx.fillRect(0, -4, 18, 8);
        ctx.strokeStyle = '#fff';
        ctx.strokeRect(0, -4, 18, 8);

        ctx.restore();

        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.icon, this.x, this.y);

        if (this.level > 0) {
            ctx.font = 'bold 10px Arial';
            ctx.fillStyle = '#fdcb6e';
            ctx.textAlign = 'right';
            ctx.textBaseline = 'top';
            ctx.fillText(`Lv${this.level + 1}`, this.x + 12, this.y - 12);
        }

        this.projectiles.forEach(p => p.render(ctx));
    }
}
