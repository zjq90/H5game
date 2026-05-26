import { SKILLS } from '../data/skills.js';
import { Character } from '../entities/Character.js';

export class BattleSystem {
    constructor() {
        this.player = null;
        this.enemies = [];
        this.turnOrder = [];
        this.currentTurnIndex = 0;
        this.isPlayerTurn = false;
        this.battleLog = [];
        this.battleActive = false;
        this.onBattleEnd = null;
        this.onTurnChange = null;
        this.onAction = null;
    }

    startBattle(player, enemies) {
        this.player = player;
        this.enemies = enemies.filter(e => e.isAlive());
        this.battleLog = [];
        this.battleActive = true;
        this.currentTurnIndex = 0;

        this.player.dead = false;
        this.player.hp = this.player.maxHp;
        this.player.mp = this.player.maxMp;

        this.calculateTurnOrder();
        this.logBattle(`战斗开始！${player.name} VS ${this.enemies.map(e => e.name).join(', ')}`);

        this.processTurn();
    }

    calculateTurnOrder() {
        const allChars = [this.player, ...this.enemies];
        this.turnOrder = allChars
            .filter(c => c.isAlive())
            .sort((a, b) => b.speed - a.speed);
    }

    processTurn() {
        if (!this.battleActive) return;

        this.calculateTurnOrder();
        this.currentTurnIndex = this.currentTurnIndex % this.turnOrder.length;

        const currentChar = this.turnOrder[this.currentTurnIndex];

        if (!currentChar.isAlive()) {
            this.endTurn();
            return;
        }

        if (currentChar.isStunned()) {
            this.logBattle(`${currentChar.name} 被眩晕，无法行动！`);
            currentChar.removeStatusEffect('stun');
            currentChar.removeStatusEffect('paralyze');
            setTimeout(() => this.endTurn(), 1000);
            return;
        }

        const statusResults = currentChar.tickStatusEffects();
        statusResults.forEach(r => {
            this.logBattle(`${currentChar.name} 受到 ${r.type === 'burn' ? '灼烧' : '中毒'} 伤害 ${r.damage}`);
        });

        if (!currentChar.isAlive()) {
            this.checkBattleEnd();
            return;
        }

        if (currentChar === this.player) {
            this.isPlayerTurn = true;
            if (this.onTurnChange) this.onTurnChange(currentChar);
        } else {
            this.isPlayerTurn = false;
            if (this.onTurnChange) this.onTurnChange(currentChar);
            setTimeout(() => this.enemyAction(currentChar), 800);
        }
    }

    playerAction(skillId, target) {
        if (!this.isPlayerTurn || !this.battleActive) return false;

        const skill = SKILLS[skillId];
        if (!skill) return false;

        if (!this.player.canUseSkill(skillId)) {
            this.logBattle(`${skill.name} 正在冷却中！`);
            return false;
        }

        if (!this.player.consumeMp(skill.mpCost)) {
            this.logBattle('法力不足！');
            return false;
        }

        this.isPlayerTurn = false;
        this.player.setCooldown(skillId, skill.cooldown);

        const result = this.executeSkill(this.player, skill, target);
        this.logBattle(result.message);

        if (this.onAction) {
            this.onAction({
                attacker: this.player,
                target: target,
                skill: skill,
                result: result
            });
        }

        setTimeout(() => {
            this.checkBattleEnd();
        }, 500);

        return true;
    }

    enemyAction(enemy) {
        if (!this.battleActive) return;

        const availableSkills = enemy.skills.filter(s => enemy.canUseSkill(s));
        const skillId = availableSkills[Math.floor(Math.random() * availableSkills.length)];
        const skill = SKILLS[skillId];

        if (!skill) {
            this.endTurn();
            return;
        }

        if (!enemy.consumeMp(skill.mpCost)) {
            const normalSkill = SKILLS[`${enemy.class}_normal`];
            if (normalSkill) {
                this.executeSkill(enemy, normalSkill, this.player);
            }
            setTimeout(() => this.endTurn(), 500);
            return;
        }

        enemy.setCooldown(skillId, skill.cooldown);

        const result = this.executeSkill(enemy, skill, this.player);
        this.logBattle(result.message);

        if (this.onAction) {
            this.onAction({
                attacker: enemy,
                target: this.player,
                skill: skill,
                result: result
            });
        }

        setTimeout(() => {
            this.checkBattleEnd();
        }, 500);
    }

    executeSkill(attacker, skill, target) {
        const result = {
            message: '',
            damage: 0,
            crit: false,
            dodged: false,
            healed: 0,
            targets: []
        };

        if (skill.type === 'heal' || skill.damage < 0) {
            if (skill.range === 'aoe') {
                const healTargets = attacker === this.player
                    ? [this.player]
                    : this.enemies.filter(e => e.isAlive());
                let totalHeal = 0;
                healTargets.forEach(t => {
                    if (t.isAlive()) {
                        const h = t.heal(skill.damage);
                        totalHeal += h;
                        result.targets.push({ target: t, damage: -h, crit: false, dodged: false, healed: h });
                    }
                });
                result.healed = totalHeal;
                result.message = `${attacker.name} 使用 ${skill.name}，恢复了 ${totalHeal} 生命！`;
            } else {
                const healAmount = attacker.heal(skill.damage);
                result.healed = healAmount;
                result.targets.push({ target: attacker, damage: -healAmount, crit: false, dodged: false, healed: healAmount });
                result.message = `${attacker.name} 使用 ${skill.name}，恢复了 ${healAmount} 生命！`;
            }
            return result;
        }

        if (skill.range === 'aoe') {
            const targets = attacker === this.player ? this.enemies : [this.player];
            let totalDamage = 0;
            let critHit = false;
            targets.forEach(t => {
                if (t.isAlive()) {
                    const dmgResult = this.calculateDamage(attacker, skill, t);
                    const r = t.takeDamage(dmgResult.damage);
                    if (r.dodged) {
                        result.targets.push({ target: t, damage: 0, crit: false, dodged: true, healed: 0 });
                    } else {
                        totalDamage += r.damage;
                        if (dmgResult.crit) critHit = true;
                        this.applyElementEffect(skill, t);
                        result.targets.push({ target: t, damage: r.damage, crit: dmgResult.crit, dodged: false, healed: 0 });
                    }
                }
            });
            result.damage = totalDamage;
            result.crit = critHit;
            result.message = `${attacker.name} 使用 ${skill.name}，对全体敌人造成了 ${totalDamage} 点伤害${critHit ? '（暴击！）' : ''}！`;
        } else {
            if (!target || !target.isAlive()) {
                const targets = attacker === this.player ? this.enemies : [this.player];
                target = targets.find(t => t.isAlive()) || targets[0];
            }

            if (target) {
                const dmgResult = this.calculateDamage(attacker, skill, target);
                const r = target.takeDamage(dmgResult.damage);

                if (r.dodged) {
                    result.dodged = true;
                    result.targets.push({ target: target, damage: 0, crit: false, dodged: true, healed: 0 });
                    result.message = `${attacker.name} 使用 ${skill.name}，但 ${target.name} 闪避了攻击！`;
                } else {
                    result.damage = r.damage;
                    result.crit = dmgResult.crit;
                    this.applyElementEffect(skill, target);
                    result.targets.push({ target: target, damage: r.damage, crit: dmgResult.crit, dodged: false, healed: 0 });
                    result.message = `${attacker.name} 使用 ${skill.name}，对 ${target.name} 造成了 ${r.damage} 点伤害${dmgResult.crit ? '（暴击！）' : ''}！`;
                }
            }
        }

        return result;
    }

    calculateDamage(attacker, skill, target) {
        let baseDamage = attacker.attack * skill.damage;
        let crit = false;

        if (Math.random() < attacker.critChance) {
            baseDamage *= 1.5;
            crit = true;
        }

        const elementMod = this.getElementMultiplier(skill.element, target.element);
        baseDamage *= elementMod;

        return {
            damage: Math.floor(baseDamage),
            crit: crit
        };
    }

    getElementMultiplier(attackElement, defendElement) {
        const elementChart = {
            fire: { water: 0.7, wind: 1.3, earth: 1.0 },
            water: { fire: 1.3, earth: 0.7, lightning: 1.0 },
            wind: { earth: 1.3, water: 0.7, fire: 1.0 },
            earth: { wind: 0.7, fire: 1.3, water: 1.0 },
            lightning: { water: 1.3, earth: 0.7, wind: 1.0 }
        };

        if (!attackElement || attackElement === 'none' || !defendElement || defendElement === 'none') {
            return 1.0;
        }

        return elementChart[attackElement]?.[defendElement] || 1.0;
    }

    applyElementEffect(skill, target) {
        if (!skill.element || skill.element === 'none') return;

        const effects = {
            fire: { id: 'burn', type: 'burn', duration: 3, damagePerTurn: 0.05 },
            water: { id: 'poison', type: 'poison', duration: 3, damagePerTurn: 0.03 },
            lightning: { id: 'paralyze', type: 'paralyze', duration: 1 },
            wind: null,
            earth: null
        };

        const effect = effects[skill.element];
        if (effect && Math.random() < 0.3) {
            target.addStatusEffect(effect);
        }
    }

    endTurn() {
        this.player.decrementCooldowns();
        this.enemies.forEach(e => e.decrementCooldowns());
        this.currentTurnIndex++;
        setTimeout(() => this.processTurn(), 300);
    }

    checkBattleEnd() {
        const playerAlive = this.player.isAlive();
        const enemiesAlive = this.enemies.some(e => e.isAlive());

        if (!playerAlive) {
            this.battleActive = false;
            this.logBattle('战斗失败！');
            if (this.onBattleEnd) {
                this.onBattleEnd({ victory: false, player: this.player });
            }
        } else if (!enemiesAlive) {
            this.battleActive = false;
            this.logBattle('战斗胜利！');
            if (this.onBattleEnd) {
                this.onBattleEnd({ victory: true, player: this.player, enemies: this.enemies });
            }
        } else {
            this.endTurn();
        }
    }

    logBattle(message) {
        this.battleLog.push(message);
        if (this.battleLog.length > 50) {
            this.battleLog.shift();
        }
    }

    getBattleLog() {
        return this.battleLog;
    }
}

export default BattleSystem;
