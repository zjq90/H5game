class InputHandler {
    constructor(canvas, game, uiController, audioSystem) {
        this.canvas = canvas;
        this.game = game;
        this.uiController = uiController;
        this.audioSystem = audioSystem;
        this.isDragging = false;
        this.lastMousePos = { x: 0, y: 0 };
        this.touchStartDistance = 0;
        this.initialZoom = 1;
        this.zoomSpeed = 0.1;
        
        this.init();
    }

    init() {
        this.bindMouseEvents();
        this.bindTouchEvents();
        this.bindWheelEvent();
    }

    bindMouseEvents() {
        this.canvas.addEventListener('mousedown', (e) => this.handleMouseDown(e));
        this.canvas.addEventListener('mousemove', (e) => this.handleMouseMove(e));
        this.canvas.addEventListener('mouseup', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('mouseleave', (e) => this.handleMouseUp(e));
        this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    }

    bindTouchEvents() {
        this.canvas.addEventListener('touchstart', (e) => this.handleTouchStart(e), { passive: false });
        this.canvas.addEventListener('touchmove', (e) => this.handleTouchMove(e), { passive: false });
        this.canvas.addEventListener('touchend', (e) => this.handleTouchEnd(e));
        this.canvas.addEventListener('touchcancel', (e) => this.handleTouchEnd(e));
    }

    bindWheelEvent() {
        this.canvas.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
    }

    handleMouseDown(e) {
        if (this.isOverUI(e)) return;
        
        this.audioSystem.resume();
        
        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        if (e.button === 0) {
            this.isDragging = true;
            this.lastMousePos = { x, y };
        } else if (e.button === 2) {
            this.addPlanetAtPosition(x, y);
        }
    }

    handleMouseMove(e) {
        if (!this.isDragging) return;

        const rect = this.canvas.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        const dx = x - this.lastMousePos.x;
        const dy = y - this.lastMousePos.y;

        this.game.gameState.updateCameraOffset(dx, dy);

        this.lastMousePos = { x, y };
    }

    handleMouseUp(e) {
        if (!this.isDragging) {
            const rect = this.canvas.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const wasClick = this.isValidClick(x, y);
            if (wasClick && e.button === 0 && !this.isOverUI(e)) {
                this.addPlanetAtPosition(x, y);
            }
        }
        
        this.isDragging = false;
    }

    isValidClick(x, y) {
        const dx = Math.abs(x - this.lastMousePos.x);
        const dy = Math.abs(y - this.lastMousePos.y);
        return dx < 5 && dy < 5;
    }

    handleTouchStart(e) {
        e.preventDefault();
        this.audioSystem.resume();

        const touches = e.touches;
        const rect = this.canvas.getBoundingClientRect();

        if (touches.length === 1) {
            const touch = touches[0];
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;
            
            this.isDragging = true;
            this.lastMousePos = { x, y };
        } else if (touches.length === 2) {
            this.isDragging = false;
            this.touchStartDistance = this.getTouchDistance(touches);
            this.initialZoom = this.game.gameState.camera.zoom;
            
            const midPoint = this.getTouchMidpoint(touches, rect);
            this.lastMousePos = midPoint;
        }
    }

    handleTouchMove(e) {
        e.preventDefault();

        const touches = e.touches;
        const rect = this.canvas.getBoundingClientRect();

        if (touches.length === 1 && this.isDragging) {
            const touch = touches[0];
            const x = touch.clientX - rect.left;
            const y = touch.clientY - rect.top;

            const dx = x - this.lastMousePos.x;
            const dy = y - this.lastMousePos.y;

            this.game.gameState.updateCameraOffset(dx, dy);
            this.lastMousePos = { x, y };
        } else if (touches.length === 2) {
            const currentDistance = this.getTouchDistance(touches);
            const scale = currentDistance / this.touchStartDistance;
            
            const midPoint = this.getTouchMidpoint(touches, rect);
            const factor = scale;
            
            const newZoom = this.initialZoom * factor;
            if (newZoom >= this.game.gameState.camera.minZoom && 
                newZoom <= this.game.gameState.camera.maxZoom) {
                
                const centerX = (this.canvas.width / 2 + this.game.gameState.camera.offset.x);
                const centerY = (this.canvas.height / 2 + this.game.gameState.camera.offset.y);
                
                this.game.gameState.camera.zoom = newZoom;
                
                const offsetX = midPoint.x * (1 - scale);
                const offsetY = midPoint.y * (1 - scale);
                this.game.gameState.updateCameraOffset(offsetX, offsetY);
            }
        }
    }

    handleTouchEnd(e) {
        const touches = e.touches;
        
        if (touches.length === 0) {
            if (!this.isDragging || this.isValidClick(this.lastMousePos.x, this.lastMousePos.y)) {
                this.addPlanetAtPosition(this.lastMousePos.x, this.lastMousePos.y);
            }
            this.isDragging = false;
        }
    }

    handleWheel(e) {
        e.preventDefault();
        this.audioSystem.resume();

        const rect = this.canvas.getBoundingClientRect();
        const mouseX = e.clientX - rect.left;
        const mouseY = e.clientY - rect.top;

        const factor = e.deltaY > 0 ? (1 - this.zoomSpeed) : (1 + this.zoomSpeed);
        this.game.gameState.zoomCamera(factor, mouseX, mouseY);
    }

    getTouchDistance(touches) {
        const dx = touches[0].clientX - touches[1].clientX;
        const dy = touches[0].clientY - touches[1].clientY;
        return Math.sqrt(dx * dx + dy * dy);
    }

    getTouchMidpoint(touches, rect) {
        const x = (touches[0].clientX + touches[1].clientX) / 2 - rect.left;
        const y = (touches[0].clientY + touches[1].clientY) / 2 - rect.top;
        return { x, y };
    }

    addPlanetAtPosition(screenX, screenY) {
        if (this.isOverUI({ clientX: screenX, clientY: screenY, type: 'click' })) return;
        
        const worldPos = this.game.gameState.screenToWorld(screenX, screenY);
        this.game.addPlanetAtPosition(worldPos.x, worldPos.y);
    }

    isOverUI(e) {
        const uiPanel = document.getElementById('ui-panel');
        if (!uiPanel) return false;

        const rect = uiPanel.getBoundingClientRect();
        return e.clientX >= rect.left && 
               e.clientX <= rect.right && 
               e.clientY >= rect.top && 
               e.clientY <= rect.bottom;
    }
}