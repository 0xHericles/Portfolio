// @ts-nocheck
import { useEffect, useRef } from 'react';

// --- CONFIGURATION ---
const a = {
  PARTICLE_COUNT: 7000, // Number of particles
  PARTICLE_LIFESPAN: 350, // How long a particle lives
  PARTICLE_SIZE: 1, // Base size of particles
  PARTICLE_SPEED: 0.4, // Base speed of particles
  FIELD_SCALE: 0.0007, // The "zoom" level of the flow field
  FIELD_FORCE: 0.1, // How strongly the field affects particles
  NOISE_SPEED: 0.00004, // How fast the flow field changes over time
  TRAIL_ALPHA: 0.06, // The opacity of the trails, creates a fading effect
  CURSOR_RADIUS: 100, // The radius of the "lens" around the cursor
  CURSOR_STRENGTH: 0.5, // How much the cursor brightens the particles
};

// --- SIMPLEX NOISE GENERATOR ---
// This is a self-contained simplex noise implementation.
const F2 = 0.5 * (Math.sqrt(3.0) - 1.0);
const G2 = (3.0 - Math.sqrt(3.0)) / 6.0;
const F3 = 1.0 / 3.0;
const G3 = 1.0 / 6.0;
const F4 = (Math.sqrt(5.0) - 1.0) / 4.0;
const G4 = (5.0 - Math.sqrt(5.0)) / 20.0;

class SimplexNoise {
  constructor(random = Math.random) {
    this.p = new Uint8Array(256);
    this.perm = new Uint8Array(512);
    this.permMod12 = new Uint8Array(512);
    for (let i = 0; i < 256; i++) {
      this.p[i] = i;
    }
    for (let i = 255; i > 0; i--) {
      const r = Math.floor(random() * (i + 1));
      const t = this.p[i];
      this.p[i] = this.p[r];
      this.p[r] = t;
    }
    for (let i = 0; i < 512; i++) {
      this.perm[i] = this.p[i & 255];
      this.permMod12[i] = this.perm[i] % 12;
    }
  }

  grad3 = new Float32Array([
    1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1, 0, 1, 0, 1, -1, 0, 1, 1, 0, -1, -1, 0,
    -1, 0, 1, 1, 0, -1, 1, 0, 1, -1, 0, -1, -1,
  ]);

  noise3D(xin, yin, zin) {
    let n0, n1, n2, n3;
    const s = (xin + yin + zin) * F3;
    const i = Math.floor(xin + s);
    const j = Math.floor(yin + s);
    const k = Math.floor(zin + s);
    const t = (i + j + k) * G3;
    const X0 = i - t;
    const Y0 = j - t;
    const Z0 = k - t;
    const x0 = xin - X0;
    const y0 = yin - Y0;
    const z0 = zin - Z0;

    let i1, j1, k1;
    let i2, j2, k2;
    if (x0 >= y0) {
      if (y0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i2 = 1;
        j2 = 1;
        k2 = 0;
      } else if (x0 >= z0) {
        i1 = 1;
        j1 = 0;
        k1 = 0;
        i2 = 1;
        j2 = 0;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i2 = 1;
        j2 = 0;
        k2 = 1;
      }
    } else {
      if (y0 < z0) {
        i1 = 0;
        j1 = 0;
        k1 = 1;
        i2 = 0;
        j2 = 1;
        k2 = 1;
      } else if (x0 < z0) {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i2 = 0;
        j2 = 1;
        k2 = 1;
      } else {
        i1 = 0;
        j1 = 1;
        k1 = 0;
        i2 = 1;
        j2 = 1;
        k2 = 0;
      }
    }

    const x1 = x0 - i1 + G3;
    const y1 = y0 - j1 + G3;
    const z1 = z0 - k1 + G3;
    const x2 = x0 - i2 + 2.0 * G3;
    const y2 = y0 - j2 + 2.0 * G3;
    const z2 = z0 - k2 + 2.0 * G3;
    const x3 = x0 - 1.0 + 3.0 * G3;
    const y3 = y0 - 1.0 + 3.0 * G3;
    const z3 = z0 - 1.0 + 3.0 * G3;

    const ii = i & 255;
    const jj = j & 255;
    const kk = k & 255;

    let t0 = 0.6 - x0 * x0 - y0 * y0 - z0 * z0;
    if (t0 < 0) n0 = 0.0;
    else {
      const g = this.permMod12[ii + this.perm[jj + this.perm[kk]]] * 3;
      t0 *= t0;
      n0 = t0 * t0 * (this.grad3[g] * x0 + this.grad3[g + 1] * y0 + this.grad3[g + 2] * z0);
    }

    let t1 = 0.6 - x1 * x1 - y1 * y1 - z1 * z1;
    if (t1 < 0) n1 = 0.0;
    else {
      const g = this.permMod12[ii + i1 + this.perm[jj + j1 + this.perm[kk + k1]]] * 3;
      t1 *= t1;
      n1 = t1 * t1 * (this.grad3[g] * x1 + this.grad3[g + 1] * y1 + this.grad3[g + 2] * z1);
    }

    let t2 = 0.6 - x2 * x2 - y2 * y2 - z2 * z2;
    if (t2 < 0) n2 = 0.0;
    else {
      const g = this.permMod12[ii + i2 + this.perm[jj + j2 + this.perm[kk + k2]]] * 3;
      t2 *= t2;
      n2 = t2 * t2 * (this.grad3[g] * x2 + this.grad3[g + 1] * y2 + this.grad3[g + 2] * z2);
    }
    
    let t3 = 0.6 - x3 * x3 - y3 * y3 - z3 * z3;
    if (t3 < 0) n3 = 0.0;
    else {
      const g = this.permMod12[ii + 1 + this.perm[jj + 1 + this.perm[kk + 1]]] * 3;
      t3 *= t3;
      n3 = t3 * t3 * (this.grad3[g] * x3 + this.grad3[g + 1] * y3 + this.grad3[g + 2] * z3);
    }

    return 32.0 * (n0 + n1 + n2 + n3);
  }
}

// --- PARTICLE CLASS ---
class Particle {
  constructor(canvasWidth, canvasHeight) {
    this.w = canvasWidth;
    this.h = canvasHeight;
    this.x = Math.random() * this.w;
    this.y = Math.random() * this.h;
    this.px = this.x;
    this.py = this.y;
    this.vx = 0;
    this.vy = 0;
    this.life = Math.random() * a.PARTICLE_LIFESPAN;
    this.age = this.life;
  }

  update(noise, time, mouse) {
    // Get angle from noise field
    const angle = noise.noise3D(this.x * a.FIELD_SCALE, this.y * a.FIELD_SCALE, time) * Math.PI * 2;
    const force = a.FIELD_FORCE;
    
    // Apply force
    this.vx += Math.cos(angle) * force;
    this.vy += Math.sin(angle) * force;

    // Apply friction and speed limit
    this.vx *= (1 - a.PARTICLE_SPEED);
    this.vy *= (1 - a.PARTICLE_SPEED);

    // Update position
    this.px = this.x;
    this.py = this.y;
    this.x += this.vx;
    this.y += this.vy;

    // Handle age
    this.age--;
    if (this.age <= 0) {
      this.reset();
    }
    
    // Wrap around edges
    if (this.x > this.w) { this.x = 0; this.px = this.x; }
    if (this.x < 0) { this.x = this.w; this.px = this.x; }
    if (this.y > this.h) { this.y = 0; this.py = this.y; }
    if (this.y < 0) { this.y = this.h; this.py = this.y; }
  }

  reset() {
    this.x = Math.random() * this.w;
    this.y = Math.random() * this.h;
    this.px = this.x;
    this.py = this.y;
    this.vx = 0;
    this.vy = 0;
    this.age = Math.random() * a.PARTICLE_LIFESPAN;
  }
}

// --- THE REACT HOOK ---
const useLatentSpaceCursor = (canvasId) => {
  const canvasRef = useRef(null);
  const animationFrameId = useRef(null);
  const particles = useRef([]);
  const noise = useRef(new SimplexNoise());
  const time = useRef(0);
  const mouse = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });

  useEffect(() => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) {
      console.error("Canvas element not found");
      return;
    }
    canvasRef.current = canvas;
    const ctx = canvas.getContext('2d');

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.scale(dpr, dpr);
      
      particles.current = [];
      for (let i = 0; i < a.PARTICLE_COUNT; i++) {
        particles.current.push(new Particle(canvas.width / dpr, canvas.height / dpr));
      }
      
      ctx.fillStyle = "rgba(0, 0, 0, 1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    const draw = () => {
      // Create fading trail effect
      ctx.fillStyle = `rgba(0, 0, 0, ${a.TRAIL_ALPHA})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      time.current += a.NOISE_SPEED;
      
      particles.current.forEach(p => {
        p.update(noise.current, time.current, mouse.current);

        const dx = p.x - mouse.current.x;
        const dy = p.y - mouse.current.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        // Calculate opacity based on distance to cursor
        const opacity = Math.max(0, 1 - dist / a.CURSOR_RADIUS) * a.CURSOR_STRENGTH;

        if (opacity > 0) {
            ctx.beginPath();
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.lineWidth = a.PARTICLE_SIZE;
            ctx.moveTo(p.px, p.py);
            ctx.lineTo(p.x, p.y);
            ctx.stroke();
        }
      });
      
      animationFrameId.current = requestAnimationFrame(draw);
    };

    const handleMouseMove = (e) => {
      mouse.current = { x: e.clientX, y: e.clientY };
    };

    const handleResize = () => {
        cancelAnimationFrame(animationFrameId.current);
        setup();
        draw();
    }

    // --- Init ---
    setup();
    draw();

    // --- Event Listeners ---
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
    };
  }, [canvasId]);

  return canvasRef;
};

export default useLatentSpaceCursor; 