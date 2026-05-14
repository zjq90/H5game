const GridSystem = {
    grid: [],
    
    init: function() {
        this.grid = [];
        for (let row = 0; row < CONSTANTS.GRID.ROWS; row++) {
            this.grid[row] = [];
            for (let col = 0; col < CONSTANTS.GRID.COLS; col++) {
                this.grid[row][col] = null;
            }
        }
    },
    
    canPlant: function(col, row) {
        if (col < 0 || col >= CONSTANTS.GRID.COLS || row < 0 || row >= CONSTANTS.GRID.ROWS) {
            return false;
        }
        return this.grid[row][col] === null;
    },
    
    plant: function(plant, col, row) {
        if (this.canPlant(col, row)) {
            this.grid[row][col] = plant;
            return true;
        }
        return false;
    },
    
    removePlant: function(col, row) {
        if (col >= 0 && col < CONSTANTS.GRID.COLS && row >= 0 && row < CONSTANTS.GRID.ROWS) {
            this.grid[row][col] = null;
        }
    },
    
    getCellFromPosition: function(x, y) {
        const col = Math.floor((x - CONSTANTS.GRID.OFFSET_X) / CONSTANTS.GRID.CELL_WIDTH);
        const row = Math.floor((y - CONSTANTS.GRID.OFFSET_Y) / CONSTANTS.GRID.CELL_HEIGHT);
        return { col, row };
    },
    
    getCellCenter: function(col, row) {
        return {
            x: CONSTANTS.GRID.OFFSET_X + col * CONSTANTS.GRID.CELL_WIDTH + CONSTANTS.GRID.CELL_WIDTH / 2,
            y: CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT + CONSTANTS.GRID.CELL_HEIGHT / 2
        };
    },
    
    draw: function(ctx, canvasWidth, canvasHeight) {
        for (let row = 0; row < CONSTANTS.GRID.ROWS; row++) {
            for (let col = 0; col < CONSTANTS.GRID.COLS; col++) {
                const x = CONSTANTS.GRID.OFFSET_X + col * CONSTANTS.GRID.CELL_WIDTH;
                const y = CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT;
                
                ctx.fillStyle = (row + col) % 2 === 0 ? '#228B22' : '#1a7a1a';
                ctx.fillRect(x, y, CONSTANTS.GRID.CELL_WIDTH, CONSTANTS.GRID.CELL_HEIGHT);
                
                ctx.strokeStyle = 'rgba(0, 100, 0, 0.3)';
                ctx.strokeRect(x, y, CONSTANTS.GRID.CELL_WIDTH, CONSTANTS.GRID.CELL_HEIGHT);
            }
        }
        
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(0, CONSTANTS.GRID.OFFSET_Y, CONSTANTS.GRID.OFFSET_X - 5, CONSTANTS.GRID.ROWS * CONSTANTS.GRID.CELL_HEIGHT);
        
        ctx.font = '30px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('🏠', CONSTANTS.GRID.OFFSET_X / 2, canvasHeight / 2);
    },
    
    drawPlantPreview: function(ctx, col, row, plantType) {
        if (this.canPlant(col, row)) {
            const x = CONSTANTS.GRID.OFFSET_X + col * CONSTANTS.GRID.CELL_WIDTH + CONSTANTS.GRID.CELL_WIDTH / 2;
            const y = CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT + CONSTANTS.GRID.CELL_HEIGHT / 2;
            
            ctx.fillStyle = 'rgba(50, 205, 50, 0.3)';
            ctx.fillRect(
                CONSTANTS.GRID.OFFSET_X + col * CONSTANTS.GRID.CELL_WIDTH,
                CONSTANTS.GRID.OFFSET_Y + row * CONSTANTS.GRID.CELL_HEIGHT,
                CONSTANTS.GRID.CELL_WIDTH,
                CONSTANTS.GRID.CELL_HEIGHT
            );
            
            const config = CONSTANTS.PLANTS[plantType];
            ctx.font = '40px Arial';
            ctx.textAlign = 'center';
            ctx.globalAlpha = 0.7;
            ctx.fillText(config.icon, x, y);
            ctx.globalAlpha = 1;
        }
    }
};