class PhysicsEngine {
    constructor(gameState) {
        this.gameState = gameState;
        this.G = 0.5;
        this.softening = 100;
        this.maxForce = 100;
        this.maxVelocity = 50;
    }

    update(dt) {
        const scaledDt = dt * this.gameState.timeScale;
        const planets = this.gameState.planets;

        this.calculateGravitationalForces(planets);

        planets.forEach(planet => {
            planet.update(scaledDt);
            planet.velocity.limit(this.maxVelocity);
        });

        return this.checkCollisions(planets);
    }

    calculateGravitationalForces(planets) {
        for (let i = 0; i < planets.length; i++) {
            const planetA = planets[i];
            if (planetA.isFixed) continue;

            let netForce = new Vector2D(0, 0);

            for (let j = 0; j < planets.length; j++) {
                if (i === j) continue;

                const planetB = planets[j];
                
                const distanceVector = Vector2D.sub(planetB.position, planetA.position);
                const distance = distanceVector.mag();
                
                if (distance < 1) continue;
                
                const softeningSq = this.softening * this.softening;
                const distanceSq = distance * distance + softeningSq;
                
                const forceMagnitude = (this.G * planetA.mass * planetB.mass) / distanceSq;
                const limitedForce = Math.min(forceMagnitude, this.maxForce);
                
                const force = Vector2D.mul(distanceVector.normalize(), limitedForce);
                netForce.add(force);
            }

            planetA.applyForce(netForce);
        }
    }

    checkCollisions(planets) {
        for (let i = 0; i < planets.length; i++) {
            for (let j = i + 1; j < planets.length; j++) {
                const planetA = planets[i];
                const planetB = planets[j];

                if (planetA.collidesWith(planetB)) {
                    return {
                        collided: true,
                        planetA: planetA,
                        planetB: planetB
                    };
                }
            }
        }

        return { collided: false };
    }

    calculateOrbitalVelocity(centralMass, distance) {
        return Math.sqrt((this.G * centralMass) / distance);
    }

    calculateEscapeVelocity(centralMass, distance) {
        return Math.sqrt((2 * this.G * centralMass) / distance);
    }

    calculateOrbitalPeriod(centralMass, semiMajorAxis) {
        const G = this.G;
        return 2 * Math.PI * Math.sqrt(Math.pow(semiMajorAxis, 3) / (G * centralMass));
    }

    calculateAngularMomentum(planet, centralBody) {
        if (!centralBody) {
            const position = planet.position;
            const momentum = planet.getMomentum();
            return Vector2D.cross(position, momentum);
        }

        const relativePosition = Vector2D.sub(planet.position, centralBody.position);
        const relativeVelocity = Vector2D.sub(planet.velocity, centralBody.velocity);
        const momentum = Vector2D.mul(relativeVelocity, planet.mass);
        
        return Vector2D.cross(relativePosition, momentum);
    }

    calculateOrbitalElements(planet, centralBody) {
        if (!centralBody || planet === centralBody) return null;

        const r = Vector2D.sub(planet.position, centralBody.position);
        const v = Vector2D.sub(planet.velocity, centralBody.velocity);
        
        const G = this.G;
        const reducedMass = (planet.mass * centralBody.mass) / (planet.mass + centralBody.mass);
        const totalMass = planet.mass + centralBody.mass;
        
        const rMag = r.mag();
        const vMag = v.mag();
        
        const h = Vector2D.cross(r, v);
        
        const energy = 0.5 * vMag * vMag - (G * totalMass) / rMag;
        
        let semiMajorAxis = null;
        let eccentricity = null;
        
        if (Math.abs(energy) > 0.001) {
            semiMajorAxis = -(G * totalMass) / (2 * energy);
            
            const eccentricityVector = Vector2D.sub(
                Vector2D.mul(v, h / (G * totalMass)),
                Vector2D.mul(r.normalize(), 1)
            );
            eccentricity = eccentricityVector.mag();
        }
        
        return {
            semiMajorAxis,
            eccentricity,
            angularMomentum: h,
            specificEnergy: energy,
            isOrbit: energy < 0,
            rMag,
            vMag
        };
    }

    mergePlanets(planetA, planetB) {
        const survivingPlanet = planetA.mass >= planetB.mass ? planetA : planetB;
        const consumedPlanet = survivingPlanet === planetA ? planetB : planetA;
        
        survivingPlanet.mergeWith(consumedPlanet);
        
        const index = this.gameState.planets.indexOf(consumedPlanet);
        if (index !== -1) {
            this.gameState.planets.splice(index, 1);
        }
        
        return survivingPlanet;
    }

    calculateCenterOfMass() {
        const planets = this.gameState.planets;
        let totalMass = 0;
        let comPosition = new Vector2D(0, 0);
        let comVelocity = new Vector2D(0, 0);

        planets.forEach(planet => {
            totalMass += planet.mass;
            comPosition.add(Vector2D.mul(planet.position, planet.mass));
            comVelocity.add(Vector2D.mul(planet.velocity, planet.mass));
        });

        if (totalMass > 0) {
            comPosition.div(totalMass);
            comVelocity.div(totalMass);
        }

        return {
            position: comPosition,
            velocity: comVelocity,
            totalMass
        };
    }

    calculateSystemEnergy() {
        const planets = this.gameState.planets;
        let kineticEnergy = 0;
        let potentialEnergy = 0;

        planets.forEach(planet => {
            kineticEnergy += planet.getKineticEnergy();
        });

        for (let i = 0; i < planets.length; i++) {
            for (let j = i + 1; j < planets.length; j++) {
                const distance = planets[i].distanceTo(planets[j]);
                if (distance > 0) {
                    potentialEnergy -= (this.G * planets[i].mass * planets[j].mass) / distance;
                }
            }
        }

        return {
            kineticEnergy,
            potentialEnergy,
            totalEnergy: kineticEnergy + potentialEnergy
        };
    }

    getGravitationalAcceleration(planet, targetPosition) {
        let acceleration = new Vector2D(0, 0);

        this.gameState.planets.forEach(other => {
            if (other === planet) return;

            const distanceVector = Vector2D.sub(other.position, targetPosition);
            const distance = distanceVector.mag();

            if (distance < 1) return;

            const softeningSq = this.softening * this.softening;
            const distanceSq = distance * distance + softeningSq;

            const accelerationMagnitude = (this.G * other.mass) / distanceSq;
            acceleration.add(Vector2D.mul(distanceVector.normalize(), accelerationMagnitude));
        });

        return acceleration;
    }
}