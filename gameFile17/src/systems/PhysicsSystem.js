class PhysicsSystem {
    constructor(scene) {
        this.scene = scene;
    }

    update(fighter) {
        this.applyGravity(fighter);
        this.applyFriction(fighter);
        this.updateHitboxes(fighter);
    }

    applyPosition(fighter) {
        fighter.x += fighter.body.velocity.x * 0.016;
        fighter.y += fighter.body.velocity.y * 0.016;
        
        this.checkGroundCollision(fighter);
        this.clampPosition(fighter);
    }

    applyGravity(fighter) {
        if (fighter.y < GAME_CONFIG.GROUND_Y) {
            fighter.body.velocity.y += GAME_CONFIG.GRAVITY * 0.016;
        }
    }

    checkGroundCollision(fighter) {
        if (fighter.y >= GAME_CONFIG.GROUND_Y) {
            fighter.y = GAME_CONFIG.GROUND_Y;
            fighter.body.velocity.y = 0;
            fighter.isGrounded = true;
            fighter.isLaunching = false;
            
            if (fighter.state === CHARACTER_STATES.JUMP || 
                fighter.state === CHARACTER_STATES.HIT_AIR) {
                if (!fighter.inHitstun && !fighter.isKnockedDown && !fighter.isDodging) {
                    fighter.setState(CHARACTER_STATES.IDLE);
                }
            }
        } else {
            fighter.isGrounded = false;
        }
    }

    applyFriction(fighter) {
        if (fighter.isGrounded && !fighter.isAttacking && !fighter.inHitstun) {
            fighter.body.velocity.x *= 0.85;
        }
    }

    clampPosition(fighter) {
        fighter.x = Helpers.clamp(fighter.x, 100, GAME_CONFIG.WIDTH - 100);
    }

    updateHitboxes(fighter) {
        if (fighter.isAttacking) {
            fighter.attackFrame++;
            
            const attackData = this.getAttackData(fighter.currentAttack);
            if (attackData) {
                if (fighter.attackFrame >= attackData.startup && 
                    fighter.attackFrame < attackData.startup + attackData.active) {
                    fighter.hitboxActive = true;
                } else {
                    fighter.hitboxActive = false;
                }
                
                if (fighter.attackFrame >= attackData.startup + attackData.active + attackData.recovery) {
                    fighter.endAttack();
                }
            }
        }

        if (fighter.inHitstun) {
            fighter.hitstunTimer--;
            if (fighter.hitstunTimer <= 0) {
                fighter.inHitstun = false;
                if (!fighter.isKnockedDown && !fighter.isDodging && fighter.state !== CHARACTER_STATES.KO) {
                    fighter.setState(CHARACTER_STATES.IDLE);
                }
            }
        }

        if (fighter.inBlockstun) {
            fighter.blockstunTimer--;
            if (fighter.blockstunTimer <= 0) {
                fighter.inBlockstun = false;
                if (!fighter.isKnockedDown && !fighter.isDodging && fighter.state !== CHARACTER_STATES.KO) {
                    fighter.setState(CHARACTER_STATES.IDLE);
                }
            }
        }
    }

    getAttackData(attackName) {
        const attackData = {
            punch_light: { startup: 5, active: 4, recovery: 10 },
            punch_medium: { startup: 8, active: 5, recovery: 15 },
            punch_heavy: { startup: 12, active: 6, recovery: 22 },
            kick_light: { startup: 7, active: 5, recovery: 12 },
            kick_medium: { startup: 10, active: 6, recovery: 18 },
            kick_heavy: { startup: 15, active: 8, recovery: 25 },
            hadouken: { startup: 15, active: 30, recovery: 25 },
            shoryuken: { startup: 8, active: 20, recovery: 30 },
            super: { startup: 20, active: 40, recovery: 50 }
        };
        return attackData[attackName];
    }

    checkWallCollision(fighter) {
        const leftWall = 50;
        const rightWall = GAME_CONFIG.WIDTH - 50;
        
        if (fighter.x <= leftWall) {
            fighter.x = leftWall;
            fighter.body.velocity.x = 0;
        } else if (fighter.x >= rightWall) {
            fighter.x = rightWall;
            fighter.body.velocity.x = 0;
        }
    }

    checkCharacterCollision(fighter1, fighter2) {
        const distance = Math.abs(fighter1.x - fighter2.x);
        const minDistance = 70;
        
        if (distance < minDistance) {
            const overlap = minDistance - distance;
            const direction = fighter1.x < fighter2.x ? -1 : 1;
            
            const canMove1 = !fighter1.isAttacking && !fighter1.inHitstun && 
                             !fighter1.isKnockedDown && !fighter1.isDodging;
            const canMove2 = !fighter2.isAttacking && !fighter2.inHitstun && 
                             !fighter2.isKnockedDown && !fighter2.isDodging;
            
            const pushAmount = Math.min(overlap, 5);
            
            if (canMove1 && canMove2) {
                fighter1.x += direction * pushAmount * 0.5;
                fighter2.x -= direction * pushAmount * 0.5;
            } else if (canMove1) {
                fighter1.x += direction * pushAmount;
            } else if (canMove2) {
                fighter2.x -= direction * pushAmount;
            }
            
            const maxPushSpeed = 200;
            if (canMove1) {
                const newVelocity = fighter1.body.velocity.x + direction * pushAmount * 2;
                fighter1.body.velocity.x = Phaser.Math.Clamp(newVelocity, -maxPushSpeed, maxPushSpeed);
            }
            if (canMove2) {
                const newVelocity = fighter2.body.velocity.x - direction * pushAmount * 2;
                fighter2.body.velocity.x = Phaser.Math.Clamp(newVelocity, -maxPushSpeed, maxPushSpeed);
            }
        }
    }

    launchProjectile(fighter, type) {
        const projectile = this.scene.add.rectangle(
            fighter.x + (fighter.facingRight ? 50 : -50),
            fighter.y - 50,
            40,
            40,
            0x00ffff
        );
        
        this.scene.physics.add.existing(projectile);
        projectile.body.setVelocityX(fighter.facingRight ? 500 : -500);
        projectile.body.setAllowGravity(false);
        
        projectile.owner = fighter;
        projectile.type = type;
        projectile.damage = ATTACK_PROPERTIES[type]?.damage || 20;
        
        this.scene.projectiles.add(projectile);
        
        this.scene.tweens.add({
            targets: projectile,
            scale: { from: 0.5, to: 1 },
            duration: 200,
            ease: 'Back.out'
        });
        
        return projectile;
    }

    updateProjectiles(projectiles, target1, target2) {
        projectiles.getChildren().forEach(projectile => {
            if (projectile.x < 0 || projectile.x > GAME_CONFIG.WIDTH) {
                projectile.destroy();
                return;
            }
            
            const hitbox = {
                x: projectile.x - projectile.width / 2,
                y: projectile.y - projectile.height / 2,
                width: projectile.width,
                height: projectile.height
            };
            
            const targets = [target1, target2];
            for (const target of targets) {
                if (!target || projectile.owner === target) continue;
                
                const hurtbox = target.getHurtbox();
                
                if (Helpers.checkCollision(hitbox, hurtbox)) {
                    const props = ATTACK_PROPERTIES[projectile.type] || ATTACK_PROPERTIES.hadouken;
                    
                    if (target.isBlocking(projectile.owner)) {
                        target.applyBlockstun(props.blockstun);
                        target.reduceStamina(10);
                    } else {
                        target.takeDamage(projectile.damage, props.launch, props.knockdown);
                        target.applyHitstun(props.hitstun);
                        target.applyPushback(props.pushback, projectile.owner.facingRight);
                    }
                    
                    Helpers.createParticle(this.scene, projectile.x, projectile.y, 0x00ffff, 20);
                    projectile.destroy();
                    break;
                }
            }
        });
    }
}
