class GameState {
    constructor() {
        this.planets = [];
        this.isPaused = false;
        this.timeScale = 1.0;
        this.gravitationalConstant = 0.5;
        this.isCollided = false;
        this.selectedPlanet = null;
        
        this.camera = {
            offset: new Vector2D(0, 0),
            zoom: 1.0,
            minZoom: 0.2,
            maxZoom: 3.0
        };
        
        this.settings = {
            showTrails: true,
            showOrbitLines: true,
            showVectors: false,
            showLabels: true,
            showGrid: false
        };
        
        this.stats = {
            totalKineticEnergy: 0,
            totalPotentialEnergy: 0,
            totalMechanicalEnergy: 0,
            keplerStatus: '等待观测...'
        };
    }

    addPlanet(planet) {
        this.planets.push(planet);
    }

    removePlanet(index) {
        if (index >= 0 && index < this.planets.length) {
            this.planets.splice(index, 1);
        }
    }

    removeAllPlanets() {
        this.planets = [];
        this.selectedPlanet = null;
    }

    clearAllTrails() {
        this.planets.forEach(planet => {
            planet.clearTrail();
        });
    }

    getPlanetCount() {
        return this.planets.length;
    }

    getPlanet(index) {
        return this.planets[index];
    }

    getPlanets() {
        return [...this.planets];
    }

    togglePause() {
        this.isPaused = !this.isPaused;
        return this.isPaused;
    }

    setTimeScale(value) {
        this.timeScale = Math.max(0.1, Math.min(5.0, value));
    }

    setCollision(value) {
        this.isCollided = value;
    }

    updateCameraOffset(dx, dy) {
        this.camera.offset.add(new Vector2D(dx, dy));
    }

    setCameraOffset(x, y) {
        this.camera.offset.set(x, y);
    }

    zoomCamera(factor, centerX, centerY) {
        const newZoom = this.camera.zoom * factor;
        if (newZoom >= this.camera.minZoom && newZoom <= this.camera.maxZoom) {
            const offsetX = centerX * (1 - factor);
            const offsetY = centerY * (1 - factor);
            this.camera.zoom = newZoom;
            this.camera.offset.add(new Vector2D(offsetX, offsetY));
        }
    }

    resetCamera() {
        this.camera.offset.set(0, 0);
        this.camera.zoom = 1.0;
    }

    reset() {
        this.planets = [];
        this.isPaused = false;
        this.timeScale = 1.0;
        this.isCollided = false;
        this.selectedPlanet = null;
        this.stats.totalKineticEnergy = 0;
        this.stats.totalPotentialEnergy = 0;
        this.stats.totalMechanicalEnergy = 0;
        this.stats.keplerStatus = '等待观测...';
        this.resetCamera();
    }

    calculateStats() {
        let totalKE = 0;
        
        this.planets.forEach(planet => {
            totalKE += planet.getKineticEnergy();
        });
        
        this.stats.totalKineticEnergy = totalKE;
        
        return this.stats;
    }

    selectPlanetAt(x, y, worldToScreen) {
        const worldPos = this.screenToWorld(x, y, worldToScreen);
        
        for (let i = this.planets.length - 1; i >= 0; i--) {
            const planet = this.planets[i];
            const distance = Vector2D.dist(worldPos, planet.position);
            
            if (distance <= planet.radius * this.camera.zoom) {
                this.selectedPlanet = planet;
                return planet;
            }
        }
        
        this.selectedPlanet = null;
        return null;
    }

    worldToScreen(worldPos) {
        const screenX = (worldPos.x + this.camera.offset.x) * this.camera.zoom;
        const screenY = (worldPos.y + this.camera.offset.y) * this.camera.zoom;
        return new Vector2D(screenX, screenY);
    }

    screenToWorld(screenX, screenY) {
        const worldX = (screenX / this.camera.zoom) - this.camera.offset.x;
        const worldY = (screenY / this.camera.zoom) - this.camera.offset.y;
        return new Vector2D(worldX, worldY);
    }
}