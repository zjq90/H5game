let game;

document.addEventListener('DOMContentLoaded', () => {
    game = new Game();
});

window.addEventListener('load', () => {
    if (game) {
        game.resizeCanvas();
    }
});
