// @ts-nocheck
import { useEffect, useRef } from 'react';

// --- CONFIGURATION ---
const config = {
  BOID_COUNT: 50,
  BOID_SIZE: 5,
  MAX_SPEED: 2.5,
  MAX_FORCE: 0.15,
  SEPARATION_RADIUS: 25,
  ALIGNMENT_RADIUS: 50,
  COHESION_RADIUS: 50,
  MOUSE_SEEK_RADIUS: 250, // Boids will seek the mouse only when it's this close
  BACKGROUND_COLOR: 'rgba(0, 0, 0, 0.5)',
  BOID_COLOR: 'rgba(255, 255, 255, 0.8)',
};

// --- VECTOR UTILITY ---
class Vector {
  constructor(public x = 0, public y = 0) {}
  add(v) { this.x += v.x; this.y += v.y; return this; }
  subtract(v) { this.x -= v.x; this.y -= v.y; return this; }
  multiply(s) { this.x *= s; this.y *= s; return this; }
  divide(s) { this.x /= s; this.y /= s; return this; }
  magnitude() { return Math.sqrt(this.x * this.x + this.y * this.y); }
  normalize() { const m = this.magnitude(); if (m > 0) this.divide(m); return this; }
  limit(max) { if (this.magnitude() > max) { this.normalize().multiply(max); } return this; }
  static distance(v1, v2) { return Math.sqrt((v1.x - v2.x)**2 + (v1.y - v2.y)**2); }
}

// --- BOID CLASS ---
class Boid {
  constructor(width, height) {
    this.position = new Vector(Math.random() * width, Math.random() * height);
    this.velocity = new Vector(Math.random() * 2 - 1, Math.random() * 2 - 1);
    this.acceleration = new Vector();
    this.width = width;
    this.height = height;
  }

  applyForce(force) {
    this.acceleration.add(force);
  }

  flock(boids, mouse) {
    let separation = this.separate(boids);
    let alignment = this.align(boids);
    let cohesion = this.cohere(boids);
    let mouseSeek = this.seek(mouse);

    // Weight the forces
    separation.multiply(1.8);
    alignment.multiply(1.0);
    cohesion.multiply(1.0);
    mouseSeek.multiply(0.5);

    this.applyForce(separation);
    this.applyForce(alignment);
    this.applyForce(cohesion);
    this.applyForce(mouseSeek);
  }

  update() {
    this.velocity.add(this.acceleration);
    this.velocity.limit(config.MAX_SPEED);
    this.position.add(this.velocity);
    this.acceleration.multiply(0); // Reset acceleration
    this.wrap();
  }
  
  wrap() {
    if (this.position.x < -config.BOID_SIZE) this.position.x = this.width + config.BOID_SIZE;
    if (this.position.y < -config.BOID_SIZE) this.position.y = this.height + config.BOID_SIZE;
    if (this.position.x > this.width + config.BOID_SIZE) this.position.x = -config.BOID_SIZE;
    if (this.position.y > this.height + config.BOID_SIZE) this.position.y = -config.BOID_SIZE;
  }

  seek(target) {
    if (!target) return new Vector();
    const desired = new Vector(target.x, target.y).subtract(this.position);
    const d = desired.magnitude();

    if (d < config.MOUSE_SEEK_RADIUS) {
        desired.normalize().multiply(config.MAX_SPEED);
        const steer = desired.subtract(this.velocity);
        steer.limit(config.MAX_FORCE);
        return steer;
    }
    return new Vector();
  }

  separate(boids) {
    const steer = new Vector();
    let count = 0;
    for (const other of boids) {
      const d = Vector.distance(this.position, other.position);
      if (d > 0 && d < config.SEPARATION_RADIUS) {
        let diff = new Vector(this.position.x, this.position.y).subtract(other.position);
        diff.normalize().divide(d); // Weight by distance
        steer.add(diff);
        count++;
      }
    }
    if (count > 0) steer.divide(count);
    if (steer.magnitude() > 0) {
      steer.normalize().multiply(config.MAX_SPEED).subtract(this.velocity).limit(config.MAX_FORCE);
    }
    return steer;
  }

  align(boids) {
    const sum = new Vector();
    let count = 0;
    for (const other of boids) {
      const d = Vector.distance(this.position, other.position);
      if (d > 0 && d < config.ALIGNMENT_RADIUS) {
        sum.add(other.velocity);
        count++;
      }
    }
    if (count > 0) {
      sum.divide(count).normalize().multiply(config.MAX_SPEED);
      const steer = sum.subtract(this.velocity).limit(config.MAX_FORCE);
      return steer;
    }
    return new Vector();
  }

  cohere(boids) {
    const sum = new Vector();
    let count = 0;
    for (const other of boids) {
      const d = Vector.distance(this.position, other.position);
      if (d > 0 && d < config.COHESION_RADIUS) {
        sum.add(other.position);
        count++;
      }
    }
    if (count > 0) {
      sum.divide(count);
      return this.seek(sum);
    }
    return new Vector();
  }

  draw(ctx) {
    ctx.save();
    ctx.translate(this.position.x, this.position.y);
    ctx.rotate(Math.atan2(this.velocity.y, this.velocity.x));
    
    ctx.beginPath();
    ctx.moveTo(config.BOID_SIZE, 0);
    ctx.lineTo(-config.BOID_SIZE, config.BOID_SIZE / 2);
    ctx.lineTo(-config.BOID_SIZE, -config.BOID_SIZE / 2);
    ctx.closePath();
    
    ctx.fillStyle = config.BOID_COLOR;
    ctx.fill();
    
    ctx.restore();
  }
}


// --- THE REACT HOOK ---
const useBoidsCursor = (canvasId) => {
    const canvasRef = useRef(null);
    const flock = useRef([]);
    const animationFrameId = useRef(null);
    const mouse = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;
        canvasRef.current = canvas;
        const ctx = canvas.getContext('2d');

        const setup = () => {
            const dpr = window.devicePixelRatio || 1;
            canvas.width = window.innerWidth * dpr;
            canvas.height = window.innerHeight * dpr;
            ctx.scale(dpr, dpr);

            // Initialize mouse position after window is available
            mouse.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

            const w = canvas.width / dpr;
            const h = canvas.height / dpr;
            flock.current = [];
            for (let i = 0; i < config.BOID_COUNT; i++) {
                flock.current.push(new Boid(w, h));
            }
        };

        const draw = () => {
            const w = canvas.width / (window.devicePixelRatio || 1);
            const h = canvas.height / (window.devicePixelRatio || 1);

            ctx.fillStyle = config.BACKGROUND_COLOR;
            ctx.fillRect(0, 0, w, h);

            for (const boid of flock.current) {
                boid.flock(flock.current, mouse.current);
                boid.update();
                boid.draw(ctx);
            }
            
            animationFrameId.current = requestAnimationFrame(draw);
        };

        const handleMouseMove = (e) => {
            mouse.current = { x: e.clientX, y: e.clientY };
        };

        const handleResize = () => {
            cancelAnimationFrame(animationFrameId.current);
            setup();
            draw();
        };

        setup();
        draw();

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('resize', handleResize);

        return () => {
            cancelAnimationFrame(animationFrameId.current);
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('resize', handleResize);
        };

    }, [canvasId]);
};

export default useBoidsCursor; 