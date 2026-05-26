import { SKILLS, SKILL_TREES } from '../data/skills.js';

export class SkillSystem {
    constructor() {
        this.allSkills = SKILLS;
        this.skillTrees = SKILL_TREES;
    }

    getSkill(skillId) {
        return this.allSkills[skillId];
    }

    getSkillTree(className) {
        return this.skillTrees[className] || [];
    }

    getSkillType(skillId) {
        const skill = this.allSkills[skillId];
        return skill ? skill.type : 'normal';
    }

    isSkillReady(character, skillId) {
        return character.canUseSkill(skillId) && character.mp >= (this.allSkills[skillId]?.mpCost || 0);
    }

    getAvailableSkills(character) {
        return character.skills.filter(skillId => this.isSkillReady(character, skillId));
    }

    getSkillCooldownText(character, skillId) {
        const cooldown = character.skillCooldowns[skillId] || 0;
        return cooldown > 0 ? `冷却: ${cooldown}回合` : '就绪';
    }

    getSkillDescription(skillId) {
        const skill = this.allSkills[skillId];
        if (!skill) return '';

        let desc = skill.description || '';
        desc += `\n伤害倍率: ${skill.damage}x`;
        desc += `\n法力消耗: ${skill.mpCost}`;
        if (skill.cooldown > 0) {
            desc += `\n冷却时间: ${skill.cooldown}回合`;
        }
        desc += `\n范围: ${this.getRangeText(skill.range)}`;
        if (skill.element && skill.element !== 'none') {
            desc += `\n属性: ${this.getElementText(skill.element)}`;
        }
        return desc;
    }

    getRangeText(range) {
        const texts = {
            melee: '近战',
            ranged: '远程',
            aoe: '全体',
            single: '单体'
        };
        return texts[range] || range;
    }

    getElementText(element) {
        const texts = {
            fire: '火',
            water: '水',
            wind: '风',
            earth: '土',
            lightning: '雷'
        };
        return texts[element] || element;
    }

    getElementColor(element) {
        const colors = {
            fire: '#ff4500',
            water: '#3498db',
            wind: '#2ecc71',
            earth: '#d4a574',
            lightning: '#f1c40f',
            none: '#ffffff'
        };
        return colors[element] || '#ffffff';
    }
}

export default SkillSystem;
