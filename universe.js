/**
 * Cosmic Universe Background System
 * Renders an animated starfield and nebula effects on a global canvas
 */

class CosmicUniverse {
    constructor() {
        this.canvas = document.getElementById('cosmic-bg');
        if (!this.canvas) return;

        this.ctx = this.canvas.getContext('2d');
        this.stars = [];
        this.nebulas = [];
        this.resize();

        window.addEventListener('resize', () => {
            this.resize();
            this.initNebulas();
        });
        
        this.initStars(220);
        this.initNebulas();
        this.animate();
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    initStars(count) {
        this.stars = [];
        for (let i = 0; i < count; i++) {
            this.stars.push({
                x: Math.random() * this.canvas.width,
                y: Math.random() * this.canvas.height,
                radius: Math.random() * 1.5,
                vx: Math.floor(Math.random() * 40) - 20,
                vy: Math.floor(Math.random() * 40) - 20,
                twinkleSpeed: 0.005 + Math.random() * 0.015,
                alpha: Math.random()
            });
        }
    }

    initNebulas() {
        const size = Math.min(this.canvas.width, this.canvas.height);
        this.nebulas = [
            {
                x: this.canvas.width * 0.25,
                y: this.canvas.height * 0.3,
                radius: size * 0.55,
                color: 'rgba(139, 92, 246, 0.11)', // Deep space lavender
                vx: 0.08,
                vy: 0.05
            },
            {
                x: this.canvas.width * 0.75,
                y: this.canvas.height * 0.7,
                radius: size * 0.65,
                color: 'rgba(6, 182, 212, 0.08)', // Aurora turquoise
                vx: -0.06,
                vy: 0.09
            },
            {
                x: this.canvas.width * 0.5,
                y: this.canvas.height * 0.5,
                radius: size * 0.5,
                color: 'rgba(236, 72, 153, 0.04)', // Cosmic nebula rose
                vx: 0.04,
                vy: -0.07
            }
        ];
    }

    animate() {
        // Deep space base fill
        this.ctx.fillStyle = '#03001e';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Draw Nebulas / Space Fog
        this.nebulas.forEach(nebula => {
            nebula.x += nebula.vx;
            nebula.y += nebula.vy;

            // Soft boundaries collision
            if (nebula.x < 0 || nebula.x > this.canvas.width) nebula.vx = -nebula.vx;
            if (nebula.y < 0 || nebula.y > this.canvas.height) nebula.vy = -nebula.vy;

            const grad = this.ctx.createRadialGradient(
                nebula.x, nebula.y, 0,
                nebula.x, nebula.y, nebula.radius
            );
            grad.addColorStop(0, nebula.color);
            grad.addColorStop(1, 'rgba(3, 0, 30, 0)');
            
            this.ctx.fillStyle = grad;
            this.ctx.beginPath();
            this.ctx.arc(nebula.x, nebula.y, nebula.radius, 0, Math.PI * 2);
            this.ctx.fill();
        });

        // Draw Twinkling drifting stars
        this.stars.forEach(star => {
            star.alpha += star.twinkleSpeed;
            if (star.alpha <= 0.15 || star.alpha >= 0.9) {
                star.twinkleSpeed = -star.twinkleSpeed;
            }

            star.x += star.vx / 180;
            star.y += star.vy / 180;

            if (star.x < 0) star.x = this.canvas.width;
            if (star.x > this.canvas.width) star.x = 0;
            if (star.y < 0) star.y = this.canvas.height;
            if (star.y > this.canvas.height) star.y = 0;

            this.ctx.beginPath();
            this.ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
            
            const isTurquoise = star.vx > 0;
            const r = isTurquoise ? 186 : 199;
            const g = isTurquoise ? 230 : 166;
            const b = isTurquoise ? 253 : 254;
            
            this.ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.abs(star.alpha)})`;
            this.ctx.fill();
        });

        requestAnimationFrame(() => this.animate());
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('cosmic-bg')) {
        window.universe = new CosmicUniverse();
    }
});
