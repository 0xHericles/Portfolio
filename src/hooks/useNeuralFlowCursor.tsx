// @ts-nocheck
import { useEffect, useRef } from 'react';

// --- CONFIGURATION ---
const config = {
  TRAIL_LENGTH: 80,
  TRAIL_WIDTH: 1.5,
  TRAIL_OPACITY: 0.6,
  TRAIL_FADE_SPEED: 0.015,
  MOUSE_INFLUENCE_RADIUS: 200,
  MOUSE_INFLUENCE_STRENGTH: 0.3,
  AUTONOMOUS_MOVEMENT: 0.8,
  COLOR_SHIFT_SPEED: 0.008,
  BACKGROUND_FADE: 0.03,
  MAX_PARTICLES: 5,
  PARTICLE_SPEED: 0.5,
};

// --- PARTICLE CLASS ---
class Particle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.vx = (Math.random() - 0.5) * config.PARTICLE_SPEED;
    this.vy = (Math.random() - 0.5) * config.PARTICLE_SPEED;
    this.trail = [];
    this.hue = Math.random() * 360;
    this.life = 1.0;
    this.targetX = x;
    this.targetY = y;
    this.targetTimer = 0;
  }

  update(mouseX, mouseY) {
    // Add current position to trail
    this.trail.push({ x: this.x, y: this.y, life: this.life });
    
    // Limit trail length
    if (this.trail.length > config.TRAIL_LENGTH) {
      this.trail.shift();
    }

    // Autonomous movement with occasional direction changes
    this.targetTimer++;
    if (this.targetTimer > 60 + Math.random() * 120) {
      this.targetX = this.x + (Math.random() - 0.5) * 300;
      this.targetY = this.y + (Math.random() - 0.5) * 300;
      this.targetTimer = 0;
    }

    // Move towards autonomous target
    const targetDx = this.targetX - this.x;
    const targetDy = this.targetY - this.y;
    this.vx += targetDx * 0.01 * config.AUTONOMOUS_MOVEMENT;
    this.vy += targetDy * 0.01 * config.AUTONOMOUS_MOVEMENT;

    // Mouse influence (only when within radius)
    const mouseDx = mouseX - this.x;
    const mouseDy = mouseY - this.y;
    const mouseDist = Math.sqrt(mouseDx * mouseDx + mouseDy * mouseDy);
    
    if (mouseDist < config.MOUSE_INFLUENCE_RADIUS) {
      const influence = (1 - mouseDist / config.MOUSE_INFLUENCE_RADIUS) * config.MOUSE_INFLUENCE_STRENGTH;
      this.vx += mouseDx * influence * 0.01;
      this.vy += mouseDy * influence * 0.01;
    }
    
    // Apply friction and speed limit
    this.vx *= 0.98;
    this.vy *= 0.98;
    const speed = Math.sqrt(this.vx * this.vx + this.vy * this.vy);
    if (speed > config.PARTICLE_SPEED) {
      this.vx = (this.vx / speed) * config.PARTICLE_SPEED;
      this.vy = (this.vy / speed) * config.PARTICLE_SPEED;
    }
    
    // Update position
    this.x += this.vx;
    this.y += this.vy;
    
    // Wrap around edges
    if (this.x < 0) this.x = window.innerWidth;
    if (this.x > window.innerWidth) this.x = 0;
    if (this.y < 0) this.y = window.innerHeight;
    if (this.y > window.innerHeight) this.y = 0;
    
    // Update life
    this.life -= config.TRAIL_FADE_SPEED;
    if (this.life <= 0) {
      this.life = 1.0;
      this.x = Math.random() * window.innerWidth;
      this.y = Math.random() * window.innerHeight;
    }
    
    // Update hue
    this.hue += config.COLOR_SHIFT_SPEED;
    if (this.hue > 360) this.hue -= 360;
  }

  draw(ctx) {
    if (this.trail.length < 2) return;
    
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    
    // Draw trail with gradient
    for (let i = 1; i < this.trail.length; i++) {
      const point = this.trail[i];
      const prevPoint = this.trail[i - 1];
      const alpha = (point.life * config.TRAIL_OPACITY) / this.trail.length * i;
      
      ctx.strokeStyle = `hsla(${this.hue}, 70%, 60%, ${alpha})`;
      ctx.lineWidth = config.TRAIL_WIDTH * point.life;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      ctx.beginPath();
      ctx.moveTo(prevPoint.x, prevPoint.y);
      ctx.lineTo(point.x, point.y);
      ctx.stroke();
    }
    
    ctx.restore();
  }
}

// --- THE REACT HOOK ---
const useNeuralFlowCursor = (canvasId) => {
  const canvasRef = useRef(null);
  const particles = useRef([]);
  const animationFrameId = useRef(null);
  const mouse = useRef({ x: 0, y: 0 });
  const time = useRef(0);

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

      // Initialize mouse position
      mouse.current = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

      // Create particles spread across the screen
      particles.current = [];
      for (let i = 0; i < config.MAX_PARTICLES; i++) {
        particles.current.push(new Particle(
          Math.random() * window.innerWidth,
          Math.random() * window.innerHeight
        ));
      }
    };

    const draw = () => {
      const w = canvas.width / (window.devicePixelRatio || 1);
      const h = canvas.height / (window.devicePixelRatio || 1);

      // Create fading background effect
      ctx.fillStyle = `rgba(0, 0, 0, ${config.BACKGROUND_FADE})`;
      ctx.fillRect(0, 0, w, h);

      // Update and draw particles
      particles.current.forEach(particle => {
        particle.update(mouse.current.x, mouse.current.y);
        particle.draw(ctx);
      });

      time.current += 0.01;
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

export default useNeuralFlowCursor; 