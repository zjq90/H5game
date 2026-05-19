const AnimationManager = {
    canvas: null,
    ctx: null,
    particles: [],
    activeAnimations: [],
    isDrawing: false,

    init() {
        this.canvas = document.getElementById('game-canvas');
        if (!this.canvas) return;
        
        this.ctx = this.canvas.getContext('2d');
        this.resizeCanvas();
        window.addEventListener('resize', () => this.resizeCanvas());
        this.animate();
    },

    resizeCanvas() {
        if (!this.canvas) return;
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    },

    animate() {
        if (!this.ctx) return;
        
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        this.updateParticles();
        this.drawParticles();
        this.drawActiveAnimations();
        
        requestAnimationFrame(() => this.animate());
    },

    updateParticles() {
        this.particles = this.particles.filter(p => {
            p.x += p.vx;
            p.y += p.vy;
            p.life -= 0.02;
            p.vy += 0.1;
            return p.life > 0;
        });
    },

    drawParticles() {
        this.particles.forEach(p => {
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.size * p.life, 0, Math.PI * 2);
            this.ctx.fillStyle = `rgba(${p.color}, ${p.life})`;
            this.ctx.fill();
        });
    },

    drawActiveAnimations() {
        this.activeAnimations = this.activeAnimations.filter(anim => {
            anim.progress += 0.05;
            if (anim.type === 'path') {
                this.drawPathAnimation(anim);
            } else if (anim.type === 'line') {
                this.drawLineAnimation(anim);
            }
            return anim.progress < 1;
        });
    },

    drawPathAnimation(anim) {
        const progress = Math.min(anim.progress, 1);
        const points = anim.points;
        const totalSegments = points.length - 1;
        const currentSegment = Math.floor(progress * totalSegments);
        const segmentProgress = (progress * totalSegments) - currentSegment;

        this.ctx.beginPath();
        this.ctx.strokeStyle = anim.color || GameConfig.COLORS.PRIMARY;
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = 'round';
        this.ctx.lineJoin = 'round';

        for (let i = 0; i < currentSegment; i++) {
            if (i === 0) {
                this.ctx.moveTo(points[i].x, points[i].y);
            } else {
                this.ctx.lineTo(points[i].x, points[i].y);
            }
        }

        if (currentSegment < totalSegments) {
            const start = points[currentSegment];
            const end = points[currentSegment + 1];
            const x = start.x + (end.x - start.x) * segmentProgress;
            const y = start.y + (end.y - start.y) * segmentProgress;
            
            if (currentSegment === 0) {
                this.ctx.moveTo(start.x, start.y);
            }
            this.ctx.lineTo(x, y);
        }

        this.ctx.stroke();

        if (currentSegment < totalSegments) {
            const start = points[currentSegment];
            const end = points[currentSegment + 1];
            const x = start.x + (end.x - start.x) * segmentProgress;
            const y = start.y + (end.y - start.y) * segmentProgress;
            
            this.ctx.beginPath();
            this.ctx.arc(x, y, 8, 0, Math.PI * 2);
            this.ctx.fillStyle = anim.color || GameConfig.COLORS.PRIMARY;
            this.ctx.fill();
        }
    },

    drawLineAnimation(anim) {
        const progress = Math.min(anim.progress, 1);
        const x = anim.start.x + (anim.end.x - anim.start.x) * progress;
        const y = anim.start.y + (anim.end.y - anim.start.y) * progress;

        this.ctx.beginPath();
        this.ctx.strokeStyle = anim.color || GameConfig.COLORS.PRIMARY;
        this.ctx.lineWidth = 4;
        this.ctx.lineCap = 'round';
        this.ctx.moveTo(anim.start.x, anim.start.y);
        this.ctx.lineTo(x, y);
        this.ctx.stroke();
    },

    createParticles(x, y, count = 20, color = '102, 126, 234') {
        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const speed = Math.random() * 5 + 2;
            this.particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 3,
                size: Math.random() * 6 + 3,
                life: 1,
                color: color
            });
        }
    },

    createMatchParticles(x, y) {
        const colors = ['102, 126, 234', '255, 107, 107', '254, 202, 87', '132, 250, 176'];
        colors.forEach(color => {
            this.createParticles(x, y, 8, color);
        });
    },

    drawConnectionPath(points, color = GameConfig.COLORS.PRIMARY) {
        this.activeAnimations.push({
            type: 'path',
            points: points,
            progress: 0,
            color: color
        });
    },

    drawLine(start, end, color = GameConfig.COLORS.PRIMARY) {
        this.activeAnimations.push({
            type: 'line',
            start: start,
            end: end,
            progress: 0,
            color: color
        });
    },

    showComboPopup(x, y, combo) {
        const popup = document.createElement('div');
        popup.className = 'combo-popup';
        popup.textContent = combo > 1 ? `${combo}连击!` : '';
        popup.style.left = x + 'px';
        popup.style.top = y + 'px';
        document.body.appendChild(popup);

        setTimeout(() => {
            popup.remove();
        }, 1000);
    },

    shakeElement(element, intensity = 5, duration = 300) {
        const startTime = Date.now();
        const originalTransform = element.style.transform || '';

        function shake() {
            const elapsed = Date.now() - startTime;
            if (elapsed < duration) {
                const x = (Math.random() - 0.5) * intensity * 2;
                const y = (Math.random() - 0.5) * intensity * 2;
                element.style.transform = `${originalTransform} translate(${x}px, ${y}px)`;
                requestAnimationFrame(shake);
            } else {
                element.style.transform = originalTransform;
            }
        }

        shake();
    },

    pulseElement(element, scale = 1.2, duration = 300) {
        element.style.transition = `transform ${duration}ms ease`;
        element.style.transform = `scale(${scale})`;
        
        setTimeout(() => {
            element.style.transform = 'scale(1)';
        }, duration / 2);
    },

    fadeIn(element, duration = 300) {
        element.style.opacity = '0';
        element.style.transition = `opacity ${duration}ms ease`;
        element.style.display = 'flex';
        
        requestAnimationFrame(() => {
            element.style.opacity = '1';
        });
    },

    fadeOut(element, duration = 300) {
        element.style.opacity = '1';
        element.style.transition = `opacity ${duration}ms ease`;
        element.style.opacity = '0';
        
        setTimeout(() => {
            element.style.display = 'none';
        }, duration);
    },

    slideIn(element, direction = 'up', duration = 300) {
        const transforms = {
            up: 'translateY(50px)',
            down: 'translateY(-50px)',
            left: 'translateX(50px)',
            right: 'translateX(-50px)'
        };

        element.style.opacity = '0';
        element.style.transform = transforms[direction];
        element.style.transition = `opacity ${duration}ms ease, transform ${duration}ms ease`;
        element.style.display = 'flex';

        requestAnimationFrame(() => {
            element.style.opacity = '1';
            element.style.transform = 'translate(0)';
        });
    },

    clearAll() {
        this.particles = [];
        this.activeAnimations = [];
        if (this.ctx) {
            this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        }
    }
};