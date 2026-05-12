const GameConfig = {
    WIDTH: 1280,
    HEIGHT: 720,
    PITCH_WIDTH: 1000,
    PITCH_HEIGHT: 600,
    PITCH_X: 140,
    PITCH_Y: 60,
    
    GAME_TIME: 180,
    PLAYER_SPEED: 150,
    BALL_SPEED: 400,
    PASS_SPEED: 300,
    SHOOT_SPEED: 500,
    
    INERTIA_FACTOR: 0.92,
    TURN_FACTOR: 0.15,
    FRICTION: 0.95,
    
    FORMATIONS: {
        '442': {
            name: '4-4-2',
            positions: [
                {x: 0.1, y: 0.5, role: 'gk'},
                {x: 0.25, y: 0.15, role: 'rb'},
                {x: 0.25, y: 0.35, role: 'cb'},
                {x: 0.25, y: 0.65, role: 'cb'},
                {x: 0.25, y: 0.85, role: 'lb'},
                {x: 0.45, y: 0.2, role: 'rm'},
                {x: 0.45, y: 0.4, role: 'cm'},
                {x: 0.45, y: 0.6, role: 'cm'},
                {x: 0.45, y: 0.8, role: 'lm'},
                {x: 0.7, y: 0.35, role: 'st'},
                {x: 0.7, y: 0.65, role: 'st'}
            ]
        },
        '433': {
            name: '4-3-3',
            positions: [
                {x: 0.1, y: 0.5, role: 'gk'},
                {x: 0.25, y: 0.15, role: 'rb'},
                {x: 0.25, y: 0.35, role: 'cb'},
                {x: 0.25, y: 0.65, role: 'cb'},
                {x: 0.25, y: 0.85, role: 'lb'},
                {x: 0.45, y: 0.25, role: 'cm'},
                {x: 0.45, y: 0.5, role: 'cm'},
                {x: 0.45, y: 0.75, role: 'cm'},
                {x: 0.7, y: 0.15, role: 'rw'},
                {x: 0.75, y: 0.5, role: 'st'},
                {x: 0.7, y: 0.85, role: 'lw'}
            ]
        },
        '352': {
            name: '3-5-2',
            positions: [
                {x: 0.1, y: 0.5, role: 'gk'},
                {x: 0.25, y: 0.25, role: 'cb'},
                {x: 0.25, y: 0.5, role: 'cb'},
                {x: 0.25, y: 0.75, role: 'cb'},
                {x: 0.4, y: 0.1, role: 'rm'},
                {x: 0.4, y: 0.3, role: 'cm'},
                {x: 0.4, y: 0.5, role: 'cm'},
                {x: 0.4, y: 0.7, role: 'cm'},
                {x: 0.4, y: 0.9, role: 'lm'},
                {x: 0.7, y: 0.35, role: 'st'},
                {x: 0.7, y: 0.65, role: 'st'}
            ]
        },
        '532': {
            name: '5-3-2',
            positions: [
                {x: 0.1, y: 0.5, role: 'gk'},
                {x: 0.2, y: 0.1, role: 'rb'},
                {x: 0.2, y: 0.3, role: 'cb'},
                {x: 0.2, y: 0.5, role: 'cb'},
                {x: 0.2, y: 0.7, role: 'cb'},
                {x: 0.2, y: 0.9, role: 'lb'},
                {x: 0.4, y: 0.25, role: 'cm'},
                {x: 0.4, y: 0.5, role: 'cm'},
                {x: 0.4, y: 0.75, role: 'cm'},
                {x: 0.65, y: 0.35, role: 'st'},
                {x: 0.65, y: 0.65, role: 'st'}
            ]
        }
    },
    
    TACTICS: {
        'attack': {
            name: '全员进攻',
            forwardBias: 1.3,
            defenseLine: 0.5,
            pressingIntensity: 0.8
        },
        'normal': {
            name: '攻守平衡',
            forwardBias: 1.0,
            defenseLine: 0.35,
            pressingIntensity: 0.5
        },
        'counter': {
            name: '防守反击',
            forwardBias: 0.7,
            defenseLine: 0.25,
            pressingIntensity: 0.3
        },
        'wing': {
            name: '边路突破',
            forwardBias: 1.1,
            defenseLine: 0.4,
            pressingIntensity: 0.6,
            wingBias: true
        },
        'defend': {
            name: '全力防守',
            forwardBias: 0.5,
            defenseLine: 0.2,
            pressingIntensity: 0.2
        }
    },
    
    TEAMS: {
        'brazil': {name: '巴西', color: 0xfdd835, flag: '🇧🇷'},
        'germany': {name: '德国', color: 0x1976d2, flag: '🇩🇪'},
        'argentina': {name: '阿根廷', color: 0x4caf50, flag: '🇦🇷'},
        'france': {name: '法国', color: 0x1565c0, flag: '🇫🇷'},
        'spain': {name: '西班牙', color: 0xe53935, flag: '🇪🇸'},
        'italy': {name: '意大利', color: 0x2e7d32, flag: '🇮🇹'}
    },
    
    ROLE_ATTRIBUTES: {
        'gk': {speed: 50, shoot: 20, pass: 60, dribble: 30, defend: 90, stamina: 70},
        'rb': {speed: 75, shoot: 40, pass: 60, dribble: 55, defend: 70, stamina: 85},
        'lb': {speed: 75, shoot: 40, pass: 60, dribble: 55, defend: 70, stamina: 85},
        'cb': {speed: 60, shoot: 30, pass: 45, dribble: 35, defend: 85, stamina: 80},
        'cm': {speed: 70, shoot: 65, pass: 80, dribble: 70, defend: 60, stamina: 90},
        'rm': {speed: 85, shoot: 60, pass: 70, dribble: 75, defend: 45, stamina: 85},
        'lm': {speed: 85, shoot: 60, pass: 70, dribble: 75, defend: 45, stamina: 85},
        'rw': {speed: 88, shoot: 75, pass: 65, dribble: 80, defend: 35, stamina: 80},
        'lw': {speed: 88, shoot: 75, pass: 65, dribble: 80, defend: 35, stamina: 80},
        'st': {speed: 78, shoot: 90, pass: 50, dribble: 70, defend: 25, stamina: 85}
    }
};

let GameState = {
    currentScene: 'menu',
    selectedFormation: '442',
    selectedTactic: 'normal',
    selectedTeam: 'brazil',
    opponentTeam: 'germany',
    score: {team1: 0, team2: 0},
    time: 0,
    isPaused: false,
    possession: {team1: 0, team2: 0},
    currentKicker: null
};