class Renderer {
    constructor(canvas, gameState) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.gameState = gameState;
        this.stars = this.generateStars(200);
        this.backgroundColor = '#0a0a1a';
        this.orbitCache = new Map();
        this.smoothingFrames = 10;
        this.init();
    }

    init() {
        this.resize();
        window.addEventListener('resize', () => this.resize());
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    generateStars(count) {
        const stars = [];
        for (let i = 0; i < count; i++) {
            stars.push({
                x: Math.random() * 2000 - 500,
                y: Math.random() * 2000 - 500,
                size: Math.random() * 2 + 0.5,
                brightness: Math.random() * 0.5 + 0.3
            });
        }
        return stars;
    }

    render() {
        this.clear();
        this.drawStars();
        this.drawTrails();
        this.drawOrbitLines();
        this.drawPlanets();
        this.drawVectors();
    }

    clear() {
        this.ctx.fillStyle = this.backgroundColor;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        const gradient = this.ctx.createRadialGradient(
            this.canvas.width / 2, this.canvas.height / 2, 0,
            this.canvas.width / 2, this.canvas.height / 2, this.canvas.width
        );
        gradient.addColorStop(0, 'rgba(50, 50, 100, 0.1)');
        gradient.addColorStop(1, 'rgba(10, 10, 26, 0)');
        this.ctx.fillStyle = gradient;
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
    }

    drawStars() {
        const camera = this.gameState.camera;

        this.stars.forEach(star => {
            const screenX = (star.x + camera.offset.x * 0.3) * camera.zoom;
            const screenY = (star.y + camera.offset.y * 0.3) * camera.zoom;

            if (screenX > -10 && screenX < this.canvas.width + 10 &&
                screenY > -10 && screenY < this.canvas.height + 10) {
                this.ctx.beginPath();
                this.ctx.arc(screenX, screenY, star.size * camera.zoom * 0.7, 0, Math.PI * 2);
                this.ctx.fillStyle = `rgba(255, 255, 255, ${star.brightness})`;
                this.ctx.fill();
            }
        });
    }

    drawTrails() {
        const planets = this.gameState.planets;
        const camera = this.gameState.camera;

        planets.forEach(planet => {
            if (planet.trail.length < 2) return;

            this.ctx.beginPath();
            const startPos = this.worldToScreen(planet.trail[0]);
            this.ctx.moveTo(startPos.x, startPos.y);

            for (let i = 1; i < planet.trail.length; i++) {
                const pos = this.worldToScreen(planet.trail[i]);
                this.ctx.lineTo(pos.x, pos.y);
            }

            this.ctx.strokeStyle = planet.color;
            this.ctx.lineWidth = 2 * camera.zoom;
            this.ctx.lineCap = 'round';
            this.ctx.lineJoin = 'round';
            this.ctx.globalAlpha = 0.5;
            this.ctx.stroke();
            this.ctx.globalAlpha = 1;
        });
    }

    drawOrbitLines() {
        const planets = this.gameState.planets;
        const camera = this.gameState.camera;

        if (planets.length < 2) {
            this.orbitCache.clear();
            return;
        }

        const centralMass = planets.reduce((max, p) => 
            p.mass > max.mass ? p : max, planets[0]);

        const currentKeys = new Set();

        planets.forEach(planet => {
            if (planet === centralMass) return;

            const cacheKey = planet.name + '-' + centralMass.name;
            currentKeys.add(cacheKey);

            const elements = this.calculateOrbitElements(planet, centralMass);
            if (!elements) return;

            const center = this.worldToScreen(centralMass.position);

            const smoothedElements = this.smoothOrbitElements(cacheKey, elements);
            
            if (smoothedElements.isOrbit) {
                this.drawEllipticalOrbit(center, smoothedElements, planet.color, camera.zoom);
            } else {
                this.drawEscapeTrajectory(planet, centralMass, planet.color, camera.zoom);
            }
        });

        this.orbitCache.forEach((_, key) => {
            if (!currentKeys.has(key)) {
                this.orbitCache.delete(key);
            }
        });
    }

    smoothOrbitElements(cacheKey, newElements) {
        let cache = this.orbitCache.get(cacheKey);
        
        if (!cache) {
            cache = {
                elements: newElements,
                orbitCount: newElements.isOrbit ? 1 : 0,
                escapeCount: newElements.isOrbit ? 0 : 1,
                smoothedEccentricity: newElements.eccentricity,
                smoothedPeriapsisAngle: newElements.periapsisAngle,
                smoothedSemiMajor: newElements.semiMajorAxis
            };
            this.orbitCache.set(cacheKey, cache);
            return newElements;
        }

        if (newElements.isOrbit) {
            cache.orbitCount = Math.min(cache.orbitCount + 1, this.smoothingFrames);
            cache.escapeCount = Math.max(cache.escapeCount - 1, 0);
        } else {
            cache.escapeCount = Math.min(cache.escapeCount + 1, this.smoothingFrames);
            cache.orbitCount = Math.max(cache.orbitCount - 1, 0);
        }

        const smoothing = 0.8;
        cache.smoothedEccentricity = smoothing * cache.smoothedEccentricity + 
                                     (1 - smoothing) * newElements.eccentricity;
        
        const angleDiff = this.normalizeAngle(newElements.periapsisAngle - cache.smoothedPeriapsisAngle);
        cache.smoothedPeriapsisAngle = this.normalizeAngle(
            cache.smoothedPeriapsisAngle + smoothing * angleDiff
        );
        
        if (isFinite(newElements.semiMajorAxis)) {
            cache.smoothedSemiMajor = smoothing * cache.smoothedSemiMajor + 
                                      (1 - smoothing) * newElements.semiMajorAxis;
        }

        const threshold = this.smoothingFrames * 0.3;
        const smoothedIsOrbit = cache.orbitCount > cache.escapeCount && 
                                cache.orbitCount > threshold;

        return {
            semiMajorAxis: cache.smoothedSemiMajor,
            eccentricity: Math.min(cache.smoothedEccentricity, 0.999),
            isOrbit: smoothedIsOrbit,
            periapsisAngle: cache.smoothedPeriapsisAngle,
            rMag: newElements.rMag,
            vMag: newElements.vMag
        };
    }

    normalizeAngle(angle) {
        while (angle > Math.PI) angle -= 2 * Math.PI;
        while (angle < -Math.PI) angle += 2 * Math.PI;
        return angle;
    }

    drawEllipticalOrbit(center, elements, color, zoom) {
        const semiMajor = Math.abs(elements.semiMajorAxis) * zoom;
        const eccentricity = Math.min(elements.eccentricity, 0.999);
        
        if (semiMajor < 5) return;

        const semiMinor = semiMajor * Math.sqrt(1 - eccentricity * eccentricity);
        const focalDistance = semiMajor * eccentricity;

        this.ctx.save();
        this.ctx.translate(center.x, center.y);
        this.ctx.rotate(elements.periapsisAngle || 0);
        this.ctx.translate(-focalDistance, 0);

        this.ctx.beginPath();
        this.ctx.ellipse(
            0, 0,
            semiMajor,
            semiMinor,
            0, 0,
            Math.PI * 2
        );

        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2 * zoom;
        this.ctx.setLineDash([8, 6]);
        this.ctx.lineDashOffset = (Date.now() / 100) % 28;
        this.ctx.globalAlpha = 0.6;
        this.ctx.stroke();

        this.ctx.beginPath();
        this.ctx.ellipse(
            0, 0,
            semiMajor,
            semiMinor,
            0, 0,
            Math.PI * 2
        );
        
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 1 * zoom;
        this.ctx.setLineDash([]);
        this.ctx.globalAlpha = 0.25;
        this.ctx.stroke();

        this.ctx.restore();
    }

    drawEscapeTrajectory(planet, centralBody, color, zoom) {
        const center = this.worldToScreen(centralBody.position);
        const planetScreen = this.worldToScreen(planet.position);

        const r = Vector2D.sub(planet.position, centralBody.position);
        const v = Vector2D.sub(planet.velocity, centralBody.velocity);
        const velocity = v.copy().normalize();

        const endPoint = new Vector2D(
            planet.position.x + velocity.x * 800,
            planet.position.y + velocity.y * 800
        );
        const endScreen = this.worldToScreen(endPoint);

        this.ctx.save();
        this.ctx.beginPath();
        this.ctx.moveTo(planetScreen.x, planetScreen.y);
        this.ctx.lineTo(endScreen.x, endScreen.y);

        const gradient = this.ctx.createLinearGradient(
            planetScreen.x, planetScreen.y,
            endScreen.x, endScreen.y
        );
        
        const baseColor = this.parseColor(color);
        if (baseColor) {
            gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.7)`);
            gradient.addColorStop(1, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0)`);
        } else {
            gradient.addColorStop(0, 'rgba(248, 113, 113, 0.7)');
            gradient.addColorStop(1, 'rgba(248, 113, 113, 0)');
        }

        this.ctx.strokeStyle = gradient;
        this.ctx.lineWidth = 2 * zoom;
        this.ctx.setLineDash([8, 6, 2, 6]);
        this.ctx.stroke();

        this.ctx.restore();
    }

    calculateOrbitElements(planet, centralBody) {
        if (!centralBody || planet === centralBody) return null;

        const G = 0.5;
        const r = Vector2D.sub(planet.position, centralBody.position);
        const v = Vector2D.sub(planet.velocity, centralBody.velocity);

        const rMag = r.mag();
        const vMag = v.mag();
        const totalMass = planet.mass + centralBody.mass;

        if (rMag < 1) return null;

        const mu = G * totalMass;
        const energy = 0.5 * vMag * vMag - mu / rMag;

        const h = Vector2D.cross(r, v);
        const hMag = Math.abs(h);

        if (Math.abs(energy) < 0.001) {
            return {
                semiMajorAxis: Infinity,
                eccentricity: 1,
                isOrbit: false,
                periapsisAngle: r.angle(),
                rMag,
                vMag
            };
        }

        const semiMajorAxis = -mu / (2 * energy);

        let eccentricity = 0;
        let periapsisAngle = r.angle();

        if (hMag > 0.001) {
            const eccentricityX = (vMag * vMag - mu / rMag) * r.x / mu - 
                                  (Vector2D.dot(r, v) * v.x) / mu;
            const eccentricityY = (vMag * vMag - mu / rMag) * r.y / mu - 
                                  (Vector2D.dot(r, v) * v.y) / mu;
            
            eccentricity = Math.sqrt(eccentricityX * eccentricityX + eccentricityY * eccentricityY);
            
            if (eccentricity > 0.001) {
                periapsisAngle = Math.atan2(eccentricityY, eccentricityX);
            }
        } else {
            eccentricity = 1;
        }

        return {
            semiMajorAxis,
            eccentricity: Math.min(eccentricity, 0.9999),
            isOrbit: energy < 0,
            periapsisAngle,
            rMag,
            vMag
        };
    }

    drawPlanets() {
        const planets = this.gameState.planets;
        const camera = this.gameState.camera;

        planets.forEach(planet => {
            const screenPos = this.worldToScreen(planet.position);
            const radius = planet.radius * camera.zoom;

            this.drawPlanetGlow(screenPos, radius, planet.color);
            this.drawPlanetBody(screenPos, radius, planet.color);
            this.drawPlanetHighlight(screenPos, radius);

            if (this.gameState.settings.showLabels && planet.name) {
                this.drawPlanetLabel(screenPos, radius, planet);
            }

            if (this.gameState.selectedPlanet === planet) {
                this.drawSelectionRing(screenPos, radius);
            }
        });
    }

    drawPlanetGlow(pos, radius, color) {
        const glowRadius = radius * 2.5;
        const gradient = this.ctx.createRadialGradient(
            pos.x, pos.y, 0,
            pos.x, pos.y, glowRadius
        );

        const baseColor = this.parseColor(color);
        if (baseColor) {
            gradient.addColorStop(0, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.6)`);
            gradient.addColorStop(0.4, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 0.2)`);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        } else {
            gradient.addColorStop(0, 'rgba(125, 211, 252, 0.6)');
            gradient.addColorStop(0.4, 'rgba(125, 211, 252, 0.2)');
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
        }

        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, glowRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }

    drawPlanetBody(pos, radius, color) {
        const gradient = this.ctx.createRadialGradient(
            pos.x - radius * 0.3, pos.y - radius * 0.3, 0,
            pos.x, pos.y, radius
        );

        const baseColor = this.parseColor(color);
        if (baseColor) {
            gradient.addColorStop(0, `rgba(255, 255, 255, 0.9)`);
            gradient.addColorStop(0.3, `rgba(${baseColor.r}, ${baseColor.g}, ${baseColor.b}, 1)`);
            gradient.addColorStop(1, `rgba(${baseColor.r * 0.5}, ${baseColor.g * 0.5}, ${baseColor.b * 0.5}, 1)`);
        } else {
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            gradient.addColorStop(0.3, 'rgba(125, 211, 252, 1)');
            gradient.addColorStop(1, 'rgba(56, 189, 248, 1)');
        }

        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();

        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        this.ctx.lineWidth = 1;
        this.ctx.stroke();
    }

    drawPlanetHighlight(pos, radius) {
        const highlightX = pos.x - radius * 0.25;
        const highlightY = pos.y - radius * 0.25;
        const highlightRadius = radius * 0.4;

        const gradient = this.ctx.createRadialGradient(
            highlightX, highlightY, 0,
            highlightX, highlightY, highlightRadius
        );
        gradient.addColorStop(0, 'rgba(255, 255, 255, 0.6)');
        gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

        this.ctx.beginPath();
        this.ctx.arc(highlightX, highlightY, highlightRadius, 0, Math.PI * 2);
        this.ctx.fillStyle = gradient;
        this.ctx.fill();
    }

    drawPlanetLabel(pos, radius, planet) {
        this.ctx.font = `${Math.max(10, 12 * this.gameState.camera.zoom)}px 'Segoe UI', sans-serif`;
        this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
        this.ctx.textAlign = 'center';
        this.ctx.fillText(planet.name, pos.x, pos.y - radius - 8);
    }

    drawSelectionRing(pos, radius) {
        this.ctx.beginPath();
        this.ctx.arc(pos.x, pos.y, radius + 5, 0, Math.PI * 2);
        this.ctx.strokeStyle = 'rgba(125, 211, 252, 0.8)';
        this.ctx.lineWidth = 2;
        this.ctx.setLineDash([5, 5]);
        this.ctx.stroke();
        this.ctx.setLineDash([]);
    }

    drawVectors() {
        if (!this.gameState.settings.showVectors) return;

        const planets = this.gameState.planets;
        const camera = this.gameState.camera;

        planets.forEach(planet => {
            const pos = this.worldToScreen(planet.position);
            const velocityScale = 5 * camera.zoom;

            if (planet.velocity.mag() > 0.001) {
                const velEnd = {
                    x: pos.x + planet.velocity.x * velocityScale,
                    y: pos.y + planet.velocity.y * velocityScale
                };

                this.ctx.beginPath();
                this.ctx.moveTo(pos.x, pos.y);
                this.ctx.lineTo(velEnd.x, velEnd.y);
                this.ctx.strokeStyle = '#34d399';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();

                this.drawArrow(pos, velEnd, '#34d399');
            }

            if (planet.acceleration.mag() > 0.001) {
                const accScale = 100 * camera.zoom;
                const accEnd = {
                    x: pos.x + planet.acceleration.x * accScale,
                    y: pos.y + planet.acceleration.y * accScale
                };

                this.ctx.beginPath();
                this.ctx.moveTo(pos.x, pos.y);
                this.ctx.lineTo(accEnd.x, accEnd.y);
                this.ctx.strokeStyle = '#f87171';
                this.ctx.lineWidth = 2;
                this.ctx.stroke();

                this.drawArrow(pos, accEnd, '#f87171');
            }
        });
    }

    drawArrow(from, to, color) {
        const angle = Math.atan2(to.y - from.y, to.x - from.x);
        const arrowLength = 10;

        this.ctx.beginPath();
        this.ctx.moveTo(to.x, to.y);
        this.ctx.lineTo(
            to.x - arrowLength * Math.cos(angle - Math.PI / 6),
            to.y - arrowLength * Math.sin(angle - Math.PI / 6)
        );
        this.ctx.moveTo(to.x, to.y);
        this.ctx.lineTo(
            to.x - arrowLength * Math.cos(angle + Math.PI / 6),
            to.y - arrowLength * Math.sin(angle + Math.PI / 6)
        );
        this.ctx.strokeStyle = color;
        this.ctx.lineWidth = 2;
        this.ctx.stroke();
    }

    worldToScreen(worldPos) {
        return this.gameState.worldToScreen(worldPos);
    }

    parseColor(colorString) {
        const hslMatch = colorString.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
        if (hslMatch) {
            return this.hslToRgb(
                parseInt(hslMatch[1]) / 360,
                parseInt(hslMatch[2]) / 100,
                parseInt(hslMatch[3]) / 100
            );
        }
        return null;
    }

    hslToRgb(h, s, l) {
        let r, g, b;

        if (s === 0) {
            r = g = b = l;
        } else {
            const hue2rgb = (p, q, t) => {
                if (t < 0) t += 1;
                if (t > 1) t -= 1;
                if (t < 1/6) return p + (q - p) * 6 * t;
                if (t < 1/2) return q;
                if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
                return p;
            };

            const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
            const p = 2 * l - q;
            r = hue2rgb(p, q, h + 1/3);
            g = hue2rgb(p, q, h);
            b = hue2rgb(p, q, h - 1/3);
        }

        return {
            r: Math.round(r * 255),
            g: Math.round(g * 255),
            b: Math.round(b * 255)
        };
    }
}