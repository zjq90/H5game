const GameConfig = {
    width: 1280,
    height: 720,
    
    court: {
        width: 800,
        height: 400,
        x: 240,
        y: 160,
        netHeight: 15,
        serviceLine: 100,
        baselineOffset: 20
    },
    
    physics: {
        gravity: 0.4,
        airResistance: 0.998,
        bounceFactor: 0.72,
        spinFactor: 0.25,
        maxSpeed: 22,
        serveSpeed: 18,
        volleySpeed: 16
    },
    
    player: {
        speed: 4.5,
        maxStamina: 100,
        staminaRegen: 0.4,
        staminaCost: {
            run: 0.08,
            hit: 8,
            dive: 20,
            serve: 15
        },
        size: 28,
        racketLength: 40,
        racketWidth: 12
    },
    
    ai: {
        reactionTime: 400,
        difficulty: {
            easy: 0.65,
            medium: 0.85,
            hard: 1.0
        }
    },
    
    scoring: {
        points: ['0', '15', '30', '40', 'AD'],
        gamesToWin: 6,
        tiebreakAt: 6
    },
    
    timing: {
        perfectWindow: 120,
        goodWindow: 250,
        swingDuration: 350
    },
    
    sounds: {
        volume: 0.5,
        enabled: true
    }
};

const GameState = {
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    SERVING: 'serving',
    POINT_END: 'point_end',
    GAME_END: 'game_end'
};

const ShotType = {
    FOREHAND: 'forehand',
    BACKHAND: 'backhand',
    VOLLEY: 'volley',
    SMASH: 'smash',
    SERVE: 'serve'
};

const SpinType = {
    FLAT: 'flat',
    TOPSPIN: 'topspin',
    SLICE: 'slice'
};

const ServeState = {
    IDLE: 'idle',
    TOSS: 'toss',
    HIT: 'hit',
    COMPLETE: 'complete'
};