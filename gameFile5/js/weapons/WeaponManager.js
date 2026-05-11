class WeaponManager {
    constructor(scene) {
        this.scene = scene;
        this.weapons = {};
        this.currentWeapon = null;
        this.currentWeaponType = GameConfig.WEAPONS.PISTOL;
        
        this.initializeWeapons();
    }
    
    initializeWeapons() {
        this.weapons[GameConfig.WEAPONS.PISTOL] = new Pistol(this.scene);
        this.weapons[GameConfig.WEAPONS.SHOTGUN] = new Shotgun(this.scene);
        this.weapons[GameConfig.WEAPONS.MACHINE_GUN] = new MachineGun(this.scene);
        this.weapons[GameConfig.WEAPONS.LASER] = new Laser(this.scene);
        this.weapons[GameConfig.WEAPONS.ROCKET] = new Rocket(this.scene);
        this.weapons[GameConfig.WEAPONS.FLAMETHROWER] = new Flamethrower(this.scene);
        
        this.currentWeapon = this.weapons[GameConfig.WEAPONS.PISTOL];
    }
    
    switchWeapon(type) {
        if (this.weapons[type] && this.weapons[type].hasAmmo()) {
            if (this.currentWeaponType === GameConfig.WEAPONS.FLAMETHROWER) {
                this.weapons[GameConfig.WEAPONS.FLAMETHROWER].deactivate();
            }
            this.currentWeaponType = type;
            this.currentWeapon = this.weapons[type];
            GlobalState.currentWeapon = type;
            return true;
        }
        return false;
    }
    
    getWeapon(type) {
        return this.weapons[type];
    }
    
    getCurrentWeapon() {
        return this.currentWeapon;
    }
    
    getCurrentWeaponType() {
        return this.currentWeaponType;
    }
    
    fire(x, y, direction, angle = 0) {
        if (!this.currentWeapon) return null;
        
        if (this.currentWeaponType === GameConfig.WEAPONS.FLAMETHROWER) {
            if (!this.currentWeapon.active) {
                return null;
            }
        }
        
        if (!this.currentWeapon.canFire()) {
            if (!this.currentWeapon.hasAmmo() && this.currentWeaponType !== GameConfig.WEAPONS.PISTOL) {
                if (this.currentWeaponType === GameConfig.WEAPONS.FLAMETHROWER) {
                    this.currentWeapon.deactivate();
                }
                this.switchWeapon(GameConfig.WEAPONS.PISTOL);
            }
            return null;
        }
        
        return this.currentWeapon.fire(x, y, direction, angle);
    }
    
    levelUpCurrentWeapon() {
        if (this.currentWeapon) {
            return this.currentWeapon.levelUp();
        }
        return false;
    }
    
    getCurrentLevel() {
        return this.currentWeapon ? this.currentWeapon.level : 1;
    }
    
    setCurrentLevel(level) {
        if (this.currentWeapon) {
            this.currentWeapon.setLevel(level);
        }
    }
    
    addAmmo(type, amount) {
        const weapon = this.weapons[type];
        if (weapon) {
            weapon.addAmmo(amount);
        }
    }
    
    activateFlamethrower() {
        const flamethrower = this.weapons[GameConfig.WEAPONS.FLAMETHROWER];
        flamethrower.activate();
        this.switchWeapon(GameConfig.WEAPONS.FLAMETHROWER);
        GlobalState.hasFlamethrower = true;
    }
    
    getAllBulletGroups() {
        const groups = [];
        for (const key in this.weapons) {
            groups.push(this.weapons[key].getGroup());
        }
        return groups;
    }
    
    clearAllBullets() {
        for (const key in this.weapons) {
            this.weapons[key].clearBullets();
        }
    }
    
    destroy() {
        this.clearAllBullets();
        this.weapons = {};
    }
}
