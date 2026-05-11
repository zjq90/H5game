class Planet {
    constructor(x, y, mass, velocity, name = null) {
        this.position = new Vector2D(x, y);
        this.velocity = velocity || new Vector2D(0, 0);
        this.acceleration = new Vector2D(0, 0);
        this.mass = mass;
        this.radius = this.calculateRadius();
        this.name = name || this.generateName();
        this.trail = [];
        this.maxTrailLength = 200;
        this.color = this.generateColor();
        this.inclination = 0;
        this.isFixed = false;
        this.merged = false;
    }

    calculateRadius() {
        return Math.pow(this.mass, 1/3) * 5;
    }

    generateName() {
        const prefixes = ['Alpha', 'Beta', 'Gamma', 'Delta', 'Epsilon', 'Zeta', 'Eta', 'Theta'];
        const suffixes = ['Prime', 'Minor', 'Major', 'Nova', 'Star', 'Orb', 'Core', 'Sphere'];
        const prefix = prefixes[Math.floor(Math.random() * prefixes.length)];
        const suffix = suffixes[Math.floor(Math.random() * suffixes.length)];
        return `${prefix}-${suffix}`;
    }

    generateColor() {
        const colors = [
            { h: 210, s: 70, l: 60 },
            { h: 340, s: 70, l: 60 },
            { h: 120, s: 60, l: 50 },
            { h: 45, s: 80, l: 60 },
            { h: 280, s: 60, l: 60 },
            { h: 0, s: 70, l: 65 },
            { h: 180, s: 60, l: 55 },
            { h: 30, s: 75, l: 55 }
        ];
        const c = colors[Math.floor(Math.random() * colors.length)];
        return `hsl(${c.h}, ${c.s}%, ${c.l}%)`;
    }

    update(dt) {
        if (this.isFixed) return;

        this.velocity.add(Vector2D.mul(this.acceleration, dt));
        this.position.add(Vector2D.mul(this.velocity, dt));
        this.acceleration.set(0, 0);

        this.trail.push(this.position.copy());
        if (this.trail.length > this.maxTrailLength) {
            this.trail.shift();
        }
    }

    applyForce(force) {
        if (this.isFixed) return;
        const acceleration = Vector2D.div(force, this.mass);
        this.acceleration.add(acceleration);
    }

    getKineticEnergy() {
        const speed = this.velocity.mag();
        return 0.5 * this.mass * speed * speed;
    }

    getMomentum() {
        return Vector2D.mul(this.velocity, this.mass);
    }

    distanceTo(other) {
        return Vector2D.dist(this.position, other.position);
    }

    collidesWith(other) {
        const distance = this.distanceTo(other);
        return distance < (this.radius + other.radius) * 0.8;
    }

    mergeWith(other) {
        const totalMass = this.mass + other.mass;
        
        this.velocity = Vector2D.div(
            Vector2D.add(
                Vector2D.mul(this.velocity, this.mass),
                Vector2D.mul(other.velocity, other.mass)
            ),
            totalMass
        );
        
        this.position = Vector2D.div(
            Vector2D.add(
                Vector2D.mul(this.position, this.mass),
                Vector2D.mul(other.position, other.mass)
            ),
            totalMass
        );
        
        this.mass = totalMass;
        this.radius = this.calculateRadius();
        this.color = this.blendColors(this.color, other.color);
        this.merged = true;
        
        return this;
    }

    blendColors(color1, color2) {
        const hsl1 = this.parseHSL(color1);
        const hsl2 = this.parseHSL(color2);
        
        if (!hsl1 || !hsl2) return color1;
        
        const h = (hsl1.h + hsl2.h) / 2;
        const s = (hsl1.s + hsl2.s) / 2;
        const l = (hsl1.l + hsl2.l) / 2;
        
        return `hsl(${h}, ${s}%, ${l}%)`;
    }

    parseHSL(hslString) {
        const match = hslString.match(/hsl\((\d+),\s*(\d+)%,\s*(\d+)%\)/);
        if (match) {
            return {
                h: parseInt(match[1]),
                s: parseInt(match[2]),
                l: parseInt(match[3])
            };
        }
        return null;
    }

    clearTrail() {
        this.trail = [];
    }

    clone() {
        const clone = new Planet(
            this.position.x,
            this.position.y,
            this.mass,
            this.velocity.copy(),
            this.name
        );
        clone.color = this.color;
        clone.inclination = this.inclination;
        clone.isFixed = this.isFixed;
        return clone;
    }

    toJSON() {
        return {
            position: { x: this.position.x, y: this.position.y },
            velocity: { x: this.velocity.x, y: this.velocity.y },
            mass: this.mass,
            color: this.color,
            name: this.name,
            inclination: this.inclination,
            isFixed: this.isFixed
        };
    }

    static fromJSON(data) {
        const planet = new Planet(
            data.position.x,
            data.position.y,
            data.mass,
            new Vector2D(data.velocity.x, data.velocity.y),
            data.name
        );
        planet.color = data.color;
        planet.inclination = data.inclination || 0;
        planet.isFixed = data.isFixed || false;
        return planet;
    }
}