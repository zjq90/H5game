class BaseScene {
    constructor(game) {
        this.game = game;
        this.active = false;
    }

    enter(params = {}) {
        this.active = true;
        this.params = params;
    }

    exit() {
        this.active = false;
    }

    update(deltaTime) {}

    render(ctx) {}
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = BaseScene;
}