export default class ShopScene extends Phaser.Scene {
    constructor() {
        super({ key: 'ShopScene' });
    }

    create() {
        this.cameras.main.setBackgroundColor('#0a0a2a');
        
        this.add.text(240, 50, '商店', {
            fontSize: '32px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        this.goldText = this.add.text(400, 50, `💰 ${window.gameData.gold}`, {
            fontSize: '20px',
            fill: '#ffd700'
        }).setOrigin(0.5);
        
        const items = [
            { name: '散射武器升级', desc: '当前等级: ' + window.gameData.weaponLevels[0], price: 50 * window.gameData.weaponLevels[0], type: 'weapon', index: 0 },
            { name: '贯穿武器升级', desc: '当前等级: ' + window.gameData.weaponLevels[1], price: 50 * window.gameData.weaponLevels[1], type: 'weapon', index: 1 },
            { name: '跟踪武器升级', desc: '当前等级: ' + window.gameData.weaponLevels[2], price: 50 * window.gameData.weaponLevels[2], type: 'weapon', index: 2 },
            { name: '火柱武器升级', desc: '当前等级: ' + window.gameData.weaponLevels[3], price: 50 * window.gameData.weaponLevels[3], type: 'weapon', index: 3 },
            { name: '激光武器升级', desc: '当前等级: ' + window.gameData.weaponLevels[4], price: 50 * window.gameData.weaponLevels[4], type: 'weapon', index: 4 },
            { name: '残弹补满', desc: '恢复所有必杀能量', price: 30, type: 'bombs' },
            { name: '护盾', desc: '一局内免疫一次伤害', price: 100, type: 'shield' },
            { name: '解锁所有关卡密码', desc: 'WOOD, WATER, FIRE, EARTH, SUN, MOON', price: 500, type: 'unlock' }
        ];
        
        items.forEach((item, index) => {
            const y = 100 + index * 55;
            const canAfford = window.gameData.gold >= item.price;
            const maxed = item.type === 'weapon' && window.gameData.weaponLevels[item.index] >= 4;
            
            this.add.rectangle(240, y + 15, 420, 50, 0x222244).setAlpha(0.8);
            
            this.add.text(50, y, item.name, {
                fontSize: '14px',
                fill: maxed ? '#888888' : '#ffffff'
            });
            
            this.add.text(50, y + 20, item.desc, {
                fontSize: '10px',
                fill: '#888888'
            });
            
            const priceBtn = this.add.text(420, y + 10, 
                maxed ? 'MAX' : `${item.price}💰`, {
                fontSize: '14px',
                fill: (canAfford && !maxed) ? '#00ff00' : '#ff0000'
            }).setOrigin(1, 0);
            
            if (canAfford && !maxed) {
                priceBtn.setInteractive()
                    .on('pointerdown', () => this.buyItem(item))
                    .on('pointerover', () => priceBtn.setFill('#00ffff'))
                    .on('pointerout', () => priceBtn.setFill('#00ff00'));
            }
        });
        
        const backBtn = this.add.text(60, 610, '返回', {
            fontSize: '16px',
            fill: '#ffffff'
        }).setOrigin(0.5).setInteractive()
            .on('pointerdown', () => this.scene.start('MainMenuScene'))
            .on('pointerover', () => backBtn.setFill('#00ffff'))
            .on('pointerout', () => backBtn.setFill('#ffffff'));
    }
    
    buyItem(item) {
        if (window.gameData.gold < item.price) return;
        
        window.gameData.gold -= item.price;
        
        switch(item.type) {
            case 'weapon':
                if (window.gameData.weaponLevels[item.index] < 4) {
                    window.gameData.weaponLevels[item.index]++;
                }
                break;
            case 'bombs':
                window.playerState.bombs = window.playerState.maxBombs;
                break;
            case 'shield':
                window.gameData.hasShield = true;
                break;
            case 'unlock':
                window.gameData.unlockedLevels = 7;
                break;
        }
        
        window.audioManager.playPowerup();
        this.scene.restart();
    }
}