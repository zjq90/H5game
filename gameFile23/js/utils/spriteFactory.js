class SpriteFactory {
    static createPixelSprite(scene, key, width, height, pixelData, scale = 1) {
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        
        const pixelSize = 1;
        
        for (let y = 0; y < pixelData.length; y++) {
            for (let x = 0; x < pixelData[y].length; x++) {
                const color = pixelData[y][x];
                if (color && color !== 'transparent') {
                    ctx.fillStyle = color;
                    ctx.fillRect(x * pixelSize, y * pixelSize, pixelSize, pixelSize);
                }
            }
        }
        
        const texture = scene.textures.createCanvas(key, width, height);
        texture.context.drawImage(canvas, 0, 0);
        texture.refresh();
        
        return texture;
    }

    static createPlayerSprite(scene, skinId = 'classic') {
        const skin = PLAYER_SKINS.find(s => s.id === skinId) || PLAYER_SKINS[0];
        const bodyColor = skin.color;
        const skinColor = COLORS.SKIN;
        const hairColor = COLORS.HAIR_BROWN;
        
        const pixelData = [
            [null, null, hairColor, hairColor, hairColor, hairColor, null, null],
            [null, hairColor, hairColor, hairColor, hairColor, hairColor, hairColor, null],
            [null, hairColor, skinColor, skinColor, skinColor, skinColor, hairColor, null],
            [null, hairColor, skinColor, COLORS.EYE_BLACK, skinColor, COLORS.EYE_BLACK, hairColor, null],
            [null, hairColor, skinColor, skinColor, COLORS.MOUTH, skinColor, hairColor, null],
            [null, null, skinColor, skinColor, skinColor, skinColor, null, null],
            [null, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, null],
            [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
            [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
            [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
            [null, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, null],
            [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null],
            [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null],
            [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null],
            [null, '#333', '#333', null, null, '#333', '#333', null],
            [null, '#333', '#333', null, null, '#333', '#333', null]
        ];
        
        return this.createPixelSprite(scene, 'player', 8, 16, pixelData, 2);
    }

    static createPlayerAnimation(scene, skinId = 'classic') {
        const skin = PLAYER_SKINS.find(s => s.id === skinId) || PLAYER_SKINS[0];
        const bodyColor = skin.color;
        const skinColor = COLORS.SKIN;
        const hairColor = COLORS.HAIR_BROWN;
        
        const frames = [];
        
        for (let frame = 0; frame < 4; frame++) {
            const legOffset = frame % 2 === 0 ? 0 : 1;
            const pixelData = [
                [null, null, hairColor, hairColor, hairColor, hairColor, null, null],
                [null, hairColor, hairColor, hairColor, hairColor, hairColor, hairColor, null],
                [null, hairColor, skinColor, skinColor, skinColor, skinColor, hairColor, null],
                [null, hairColor, skinColor, COLORS.EYE_BLACK, skinColor, COLORS.EYE_BLACK, hairColor, null],
                [null, hairColor, skinColor, skinColor, COLORS.MOUTH, skinColor, hairColor, null],
                [null, null, skinColor, skinColor, skinColor, skinColor, null, null],
                [null, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, null],
                [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
                [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
                [bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor],
                [null, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, bodyColor, null],
                frame < 2 ? [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null] : [null, null, bodyColor, bodyColor, bodyColor, bodyColor, null, null],
                frame < 2 ? [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null] : [null, null, bodyColor, bodyColor, bodyColor, bodyColor, null, null],
                frame < 2 ? [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null] : [null, bodyColor, bodyColor, null, null, bodyColor, bodyColor, null],
                [null, '#333', '#333', null, null, '#333', '#333', null],
                [null, '#333', '#333', null, null, '#333', '#333', null]
            ];
            
            const canvas = document.createElement('canvas');
            canvas.width = 8;
            canvas.height = 16;
            const ctx = canvas.getContext('2d');
            ctx.imageSmoothingEnabled = false;
            
            for (let y = 0; y < pixelData.length; y++) {
                for (let x = 0; x < pixelData[y].length; x++) {
                    const color = pixelData[y][x];
                    if (color && color !== 'transparent') {
                        ctx.fillStyle = color;
                        ctx.fillRect(x, y, 1, 1);
                    }
                }
            }
            
            frames.push({ canvas, frame });
        }
        
        return frames;
    }

    static createEnemySprite(scene) {
        const robeColor = COLORS.MONK_ROBE;
        const robeDark = COLORS.MONK_ROBE_DARK;
        const skinColor = COLORS.MONK_SKIN;
        
        const pixelData = [
            [null, null, null, robeColor, robeColor, robeColor, null, null],
            [null, null, robeColor, robeColor, robeColor, robeColor, robeColor, null],
            [null, robeColor, robeColor, skinColor, skinColor, robeColor, robeColor, null],
            [null, robeColor, skinColor, skinColor, skinColor, skinColor, robeColor, null],
            [null, robeColor, skinColor, COLORS.EYE_BLACK, COLORS.EYE_BLACK, skinColor, robeColor, null],
            [null, robeColor, skinColor, skinColor, '#AA0000', skinColor, robeColor, null],
            [null, robeColor, robeColor, skinColor, skinColor, robeColor, robeColor, null],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeColor, robeDark, robeColor, robeColor, robeColor, robeColor, robeDark, robeColor],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor, robeColor],
            [robeDark, null, null, null, null, null, null, robeDark],
            [robeDark, null, null, null, null, null, null, robeDark]
        ];
        
        return this.createPixelSprite(scene, 'enemy', 8, 16, pixelData, 2);
    }

    static createGoldSprite(scene) {
        const pixelData = [
            [null, COLORS.GOLD_DARK, COLORS.GOLD, COLORS.GOLD, COLORS.GOLD, COLORS.GOLD_DARK, null],
            [COLORS.GOLD_DARK, COLORS.GOLD, COLORS.GOLD, '#FFF8DC', COLORS.GOLD, COLORS.GOLD, COLORS.GOLD_DARK],
            [COLORS.GOLD, COLORS.GOLD, '#FFF8DC', '#FFFACD', '#FFF8DC', COLORS.GOLD, COLORS.GOLD],
            [COLORS.GOLD, '#FFF8DC', '#FFFACD', '#FFF8DC', COLORS.GOLD, COLORS.GOLD, COLORS.GOLD_DARK],
            [COLORS.GOLD_DARK, COLORS.GOLD, COLORS.GOLD, COLORS.GOLD, COLORS.GOLD, COLORS.GOLD_DARK, null]
        ];
        
        return this.createPixelSprite(scene, 'gold', 7, 5, pixelData, 3);
    }

    static createLadderSprite(scene) {
        const pixelData = [
            [COLORS.LADDER_DARK, null, null, null, null, null, COLORS.LADDER_DARK],
            [COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER],
            [COLORS.LADDER_DARK, null, null, null, null, null, COLORS.LADDER_DARK],
            [COLORS.LADDER_DARK, null, null, null, null, null, COLORS.LADDER_DARK],
            [COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER],
            [COLORS.LADDER_DARK, null, null, null, null, null, COLORS.LADDER_DARK],
            [COLORS.LADDER_DARK, null, null, null, null, null, COLORS.LADDER_DARK],
            [COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER, COLORS.LADDER]
        ];
        
        return this.createPixelSprite(scene, 'ladder', 7, 8, pixelData, 4);
    }

    static createExitSprite(scene) {
        const pixelData = [
            [null, COLORS.EXIT_PINK, COLORS.EXIT_PINK_LIGHT, COLORS.EXIT_PINK, null],
            [COLORS.EXIT_PINK, COLORS.EXIT_PINK_LIGHT, '#FFFFFF', COLORS.EXIT_PINK_LIGHT, COLORS.EXIT_PINK],
            [COLORS.EXIT_PINK_LIGHT, '#FFFFFF', '#FFB6C1', '#FFFFFF', COLORS.EXIT_PINK_LIGHT],
            [COLORS.EXIT_PINK, COLORS.EXIT_PINK_LIGHT, '#FFFFFF', COLORS.EXIT_PINK_LIGHT, COLORS.EXIT_PINK],
            [null, COLORS.EXIT_PINK, COLORS.EXIT_PINK_LIGHT, COLORS.EXIT_PINK, null]
        ];
        
        return this.createPixelSprite(scene, 'exit', 5, 5, pixelData, 5);
    }

    static createWallSprite(scene, theme = 'FOREST') {
        const themeData = LEVEL_THEMES[theme] || LEVEL_THEMES.FOREST;
        const wallColor = themeData.wallColor;
        const wallLight = themeData.accentColor;
        
        const pixelData = [
            [wallColor, wallColor, wallLight, wallColor, wallColor, wallColor, wallLight, wallColor],
            [wallColor, wallLight, wallColor, wallColor, wallColor, wallLight, wallColor, wallColor],
            [wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor],
            [wallLight, wallColor, wallColor, wallLight, wallColor, wallColor, wallColor, wallLight],
            [wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor],
            [wallColor, wallColor, wallLight, wallColor, wallColor, wallLight, wallColor, wallColor],
            [wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor, wallColor],
            [wallLight, wallColor, wallColor, wallColor, wallLight, wallColor, wallColor, wallColor]
        ];
        
        return this.createPixelSprite(scene, `wall_${theme}`, 8, 8, pixelData, 4);
    }

    static createBananaSprite(scene) {
        const pixelData = [
            [null, null, COLORS.BANANA_BROWN, COLORS.BANANA_BROWN, null, null, null],
            [null, COLORS.BANANA_BROWN, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, null, null, null],
            [null, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, null, null],
            [null, COLORS.BANANA_YELLOW, '#FFFACD', COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, null],
            [null, null, COLORS.BANANA_YELLOW, '#FFFACD', COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW],
            [null, null, null, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, '#FFFACD', COLORS.BANANA_YELLOW],
            [null, null, null, null, COLORS.BANANA_YELLOW, COLORS.BANANA_YELLOW, COLORS.BANANA_BROWN],
            [null, null, null, null, null, COLORS.BANANA_BROWN, COLORS.BANANA_BROWN]
        ];
        
        return this.createPixelSprite(scene, 'banana', 7, 8, pixelData, 3);
    }

    static createSpeedBoostSprite(scene) {
        const pixelData = [
            [null, null, COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE, null, null, null],
            [null, COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE, '#FFFFFF', COLORS.SPEED_SHOE, null, null],
            [COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE, '#FFFFFF', '#FFFFFF', COLORS.SPEED_SHOE, COLORS.SPEED_SHOE, null],
            [COLORS.SPEED_SHOE, '#FFFFFF', '#FFFFFF', COLORS.SPEED_SHOE, COLORS.SPEED_SHOE, '#FFFFFF', COLORS.SPEED_SHOE],
            [COLORS.SPEED_SHOE, '#FFFFFF', COLORS.SPEED_SHOE, COLORS.SPEED_SHOE, '#FFFFFF', '#FFFFFF', COLORS.SPEED_SHOE_DARK],
            [COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE, COLORS.SPEED_SHOE, '#FFFFFF', '#FFFFFF', COLORS.SPEED_SHOE_DARK, null],
            [null, COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE_DARK, COLORS.SPEED_SHOE_DARK, null, null, null]
        ];
        
        return this.createPixelSprite(scene, 'speed_boost', 7, 7, pixelData, 3);
    }

    static createInvisibilitySprite(scene) {
        const pixelData = [
            [null, null, COLORS.CLOAK_DARK, COLORS.CLOAK_PURPLE, null, null, null],
            [null, COLORS.CLOAK_DARK, COLORS.CLOAK_PURPLE, '#DDA0DD', COLORS.CLOAK_PURPLE, null, null],
            [COLORS.CLOAK_DARK, COLORS.CLOAK_PURPLE, '#DDA0DD', '#E6E6FA', '#DDA0DD', COLORS.CLOAK_PURPLE, null],
            [COLORS.CLOAK_PURPLE, '#DDA0DD', '#E6E6FA', '#DDA0DD', COLORS.CLOAK_PURPLE, '#DDA0DD', COLORS.CLOAK_PURPLE],
            [COLORS.CLOAK_PURPLE, '#DDA0DD', COLORS.CLOAK_PURPLE, COLORS.CLOAK_PURPLE, '#DDA0DD', '#DDA0DD', COLORS.CLOAK_DARK],
            [COLORS.CLOAK_DARK, COLORS.CLOAK_PURPLE, COLORS.CLOAK_PURPLE, '#DDA0DD', '#DDA0DD', COLORS.CLOAK_DARK, null],
            [null, COLORS.CLOAK_DARK, COLORS.CLOAK_DARK, COLORS.CLOAK_DARK, null, null, null]
        ];
        
        return this.createPixelSprite(scene, 'invisibility', 7, 7, pixelData, 3);
    }

    static createHoleSprite(scene) {
        const pixelData = [
            [COLORS.WALL_BRICK, COLORS.WALL_BRICK_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.WALL_BRICK_DARK, COLORS.WALL_BRICK],
            [COLORS.WALL_BRICK_DARK, COLORS.HOLE_DARK, '#0d0d0d', '#0d0d0d', '#0d0d0d', '#0d0d0d', COLORS.HOLE_DARK, COLORS.WALL_BRICK_DARK],
            [COLORS.HOLE_DARK, '#0d0d0d', '#050505', '#050505', '#050505', '#050505', '#0d0d0d', COLORS.HOLE_DARK],
            [COLORS.HOLE_DARK, '#0d0d0d', '#050505', '#050505', '#050505', '#050505', '#0d0d0d', COLORS.HOLE_DARK],
            [COLORS.WALL_BRICK_DARK, COLORS.HOLE_DARK, '#0d0d0d', '#0d0d0d', '#0d0d0d', '#0d0d0d', COLORS.HOLE_DARK, COLORS.WALL_BRICK_DARK],
            [COLORS.WALL_BRICK, COLORS.WALL_BRICK_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.HOLE_DARK, COLORS.WALL_BRICK_DARK, COLORS.WALL_BRICK]
        ];
        
        return this.createPixelSprite(scene, 'hole', 8, 6, pixelData, 4);
    }

    static createStarSprite(scene) {
        const pixelData = [
            [null, null, null, COLORS.GOLD, null, null, null],
            [null, null, COLORS.GOLD, COLORS.GOLD_LIGHT, COLORS.GOLD, null, null],
            [null, COLORS.GOLD, COLORS.GOLD_LIGHT, '#FFFFFF', COLORS.GOLD_LIGHT, COLORS.GOLD, null],
            [COLORS.GOLD, COLORS.GOLD_LIGHT, '#FFFFFF', COLORS.GOLD_LIGHT, COLORS.GOLD],
            [null, COLORS.GOLD, COLORS.GOLD_LIGHT, '#FFFFFF', COLORS.GOLD_LIGHT, COLORS.GOLD, null],
            [null, null, COLORS.GOLD, COLORS.GOLD_LIGHT, COLORS.GOLD, null, null],
            [null, null, null, COLORS.GOLD, null, null, null]
        ];
        
        return this.createPixelSprite(scene, 'star', 7, 7, pixelData, 3);
    }

    static createTileset(scene) {
        const canvas = document.createElement('canvas');
        canvas.width = CONFIG.TILE_SIZE * 10;
        canvas.height = CONFIG.TILE_SIZE;
        const ctx = canvas.getContext('2d');
        ctx.imageSmoothingEnabled = false;

        for (let i = 0; i < 10; i++) {
            const x = i * CONFIG.TILE_SIZE;
            
            switch (i) {
                case 0:
                    ctx.fillStyle = 'rgba(0,0,0,0)';
                    break;
                case 1:
                case 7:
                    ctx.fillStyle = COLORS.WALL_BRICK;
                    ctx.fillRect(x, 0, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
                    ctx.fillStyle = COLORS.WALL_BRICK_DARK;
                    ctx.fillRect(x, 14, CONFIG.TILE_SIZE, 4);
                    ctx.fillRect(x, 30, CONFIG.TILE_SIZE, 2);
                    ctx.fillStyle = COLORS.WALL_BRICK_LIGHT;
                    for (let py = 0; py < 4; py++) {
                        for (let px = 0; px < 4; px++) {
                            if ((px + py) % 2 === 0) {
                                ctx.fillRect(x + px * 8 + 2, py * 8 + 2, 2, 2);
                            }
                        }
                    }
                    break;
                case 2:
                    ctx.fillStyle = COLORS.GOLD;
                    ctx.fillRect(x + 8, 8, 16, 12);
                    ctx.fillStyle = COLORS.GOLD_LIGHT;
                    ctx.fillRect(x + 10, 10, 6, 4);
                    ctx.fillStyle = COLORS.GOLD_DARK;
                    ctx.fillRect(x + 8, 18, 16, 2);
                    break;
                case 3:
                    ctx.fillStyle = COLORS.LADDER_DARK;
                    ctx.fillRect(x + 4, 0, 4, CONFIG.TILE_SIZE);
                    ctx.fillRect(x + 24, 0, 4, CONFIG.TILE_SIZE);
                    ctx.fillStyle = COLORS.LADDER;
                    for (let r = 0; r < 4; r++) {
                        ctx.fillRect(x + 4, r * 8 + 2, 24, 3);
                    }
                    break;
                case 4:
                    ctx.fillStyle = COLORS.GOLD;
                    ctx.fillRect(x + 6, 12, 20, 8);
                    ctx.fillStyle = COLORS.GOLD_LIGHT;
                    ctx.fillRect(x + 8, 14, 8, 4);
                    break;
                case 5:
                    ctx.fillStyle = COLORS.EXIT_PINK;
                    ctx.fillRect(x + 10, 4, 12, 24);
                    ctx.fillStyle = COLORS.EXIT_PINK_LIGHT;
                    ctx.fillRect(x + 12, 6, 8, 20);
                    ctx.fillStyle = '#FFFFFF';
                    ctx.fillRect(x + 14, 10, 4, 4);
                    break;
                case 6:
                    ctx.fillStyle = COLORS.HOLE_DARK;
                    ctx.fillRect(x, 0, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
                    ctx.fillStyle = '#050505';
                    ctx.fillRect(x + 4, 4, 24, 24);
                    ctx.fillStyle = COLORS.WALL_BRICK;
                    ctx.fillRect(x, 0, CONFIG.TILE_SIZE, 2);
                    ctx.fillRect(x, CONFIG.TILE_SIZE - 2, CONFIG.TILE_SIZE, 2);
                    break;
                case 8:
                    ctx.fillStyle = COLORS.LADDER_DARK;
                    ctx.fillRect(x + 4, 0, 4, CONFIG.TILE_SIZE);
                    ctx.fillRect(x + 24, 0, 4, CONFIG.TILE_SIZE);
                    ctx.fillStyle = COLORS.LADDER;
                    for (let r = 0; r < 4; r++) {
                        ctx.fillRect(x + 4, r * 8 + 2, 24, 3);
                    }
                    break;
                case 9:
                    ctx.fillStyle = COLORS.WALL_BRICK_LIGHT;
                    ctx.fillRect(x, 0, CONFIG.TILE_SIZE, CONFIG.TILE_SIZE);
                    ctx.fillStyle = COLORS.WALL_BRICK;
                    ctx.fillRect(x + 2, 2, 28, 28);
                    break;
            }
        }

        const texture = scene.textures.createCanvas('tiles', canvas.width, canvas.height);
        texture.context.drawImage(canvas, 0, 0);
        texture.refresh();
        
        return texture;
    }

    static createAllSprites(scene, skinId = 'classic') {
        this.createTileset(scene);
        this.createPlayerSprite(scene, skinId);
        this.createEnemySprite(scene);
        this.createGoldSprite(scene);
        this.createLadderSprite(scene);
        this.createExitSprite(scene);
        this.createBananaSprite(scene);
        this.createSpeedBoostSprite(scene);
        this.createInvisibilitySprite(scene);
        this.createHoleSprite(scene);
        this.createStarSprite(scene);
        
        for (let theme in LEVEL_THEMES) {
            this.createWallSprite(scene, theme);
        }
    }
}
