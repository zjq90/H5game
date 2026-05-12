class TacticsManager {
    constructor(scene) {
        this.scene = scene;
        this.currentTactic = 'normal';
        this.formation = '442';
    }
    
    setFormation(formationType) {
        this.formation = formationType;
        this.applyFormation();
    }
    
    setTactic(tacticType) {
        this.currentTactic = tacticType;
        GameState.selectedTactic = tacticType;
    }
    
    applyFormation() {
        const formation = GameConfig.FORMATIONS[this.formation];
        if (!formation) return;
        
        this.scene.team1.forEach((player, index) => {
            if (index < formation.positions.length) {
                const pos = formation.positions[index];
                player.homePosition.x = GameConfig.PITCH_X + GameConfig.PITCH_WIDTH * (0.25 + pos.x * 0.3);
                player.homePosition.y = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT * pos.y;
            }
        });
        
        this.scene.team2.forEach((player, index) => {
            if (index < formation.positions.length) {
                const pos = formation.positions[index];
                player.homePosition.x = GameConfig.PITCH_X + GameConfig.PITCH_WIDTH * (0.75 - pos.x * 0.3);
                player.homePosition.y = GameConfig.PITCH_Y + GameConfig.PITCH_HEIGHT * pos.y;
            }
        });
    }
    
    getTacticData() {
        return GameConfig.TACTICS[this.currentTactic];
    }
}