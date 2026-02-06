// @ts-nocheck
import { useEffect, useRef } from 'react';

// --- CONFIGURATION ---
const config = {
  TOKEN_CHARS: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789{}[]<>',
  GRID_RESOLUTION: 25,
  MOUSE_RADIUS: 250,
  DORMANT_OPACITY: 0.1,
  ACTIVE_OPACITY: 0.6,
  CHAR_CHANGE_STEPS: 5, // Number of character changes before settling
  CHAR_CHANGE_SPEED: 0.08, // Speed of character morphing (slower = smoother)
  // Color scheme with orange primary accent
  DORMANT_COLOR: { r: 139, g: 146, b: 165 }, // Subtle gray-blue
  ACTIVE_COLOR: { r: 255, g: 101, b: 0 }, // Vibrant orange (#FF6500)
};

// ... (lerp and randomChar functions remain the same) ...
const lerp = (a, b, t) => a + (b - a) * t;
const randomChar = () => config.TOKEN_CHARS[Math.floor(Math.random() * config.TOKEN_CHARS.length)];

// Token class - simplified for letter changes only
class Token {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.char = randomChar();
    this.opacity = config.DORMANT_OPACITY;
    this.changeProgress = 0; // 0 to 1, controls the morphing animation
    this.changeStepsRemaining = 0;
    this.nextChar = this.char;
    this.activationDelay = 0; // Delay before starting the change
    this.colorProgress = 0; // For color transition
    this.isActive = false;
  }
  
  activate(delay = 0) {
    // Activate with a delay based on distance from mouse
    if (this.changeStepsRemaining === 0 && this.activationDelay === 0) {
      this.activationDelay = delay;
      this.isActive = true;
    }
  }

  startCharChange() {
    if (this.changeStepsRemaining > 0) {
      this.nextChar = randomChar();
      this.changeProgress = 0;
    }
  }

  update() {
    // Handle activation delay countdown
    if (this.activationDelay > 0) {
      this.activationDelay--;
      if (this.activationDelay === 0) {
        // Start the character change sequence
        this.changeStepsRemaining = config.CHAR_CHANGE_STEPS;
        this.startCharChange();
      }
    }
    
    // Animate character morphing
    if (this.changeProgress < 1 && this.changeStepsRemaining > 0) {
      this.changeProgress += config.CHAR_CHANGE_SPEED;
      
      if (this.changeProgress >= 1) {
        this.char = this.nextChar;
        this.changeProgress = 0;
        this.changeStepsRemaining--;
        
        if (this.changeStepsRemaining > 0) {
          this.startCharChange();
        } else {
          // Finished changing, fade back to dormant
          this.isActive = false;
        }
      }
    }
    
    // Animate color transition (smoother)
    if (this.isActive && this.colorProgress < 1) {
      this.colorProgress = Math.min(1, this.colorProgress + 0.06);
    } else if (!this.isActive && this.colorProgress > 0) {
      this.colorProgress = Math.max(0, this.colorProgress - 0.03);
    }
    
    // Animate opacity (smoother)
    const targetOpacity = this.isActive ? config.ACTIVE_OPACITY : config.DORMANT_OPACITY;
    this.opacity = lerp(this.opacity, targetOpacity, 0.08);
  }

  draw(ctx) {
    if (this.opacity < 0.01) return;
    
    ctx.save();
    ctx.translate(this.x, this.y);
    
    // Interpolate between dormant and active colors
    const r = Math.round(lerp(config.DORMANT_COLOR.r, config.ACTIVE_COLOR.r, this.colorProgress));
    const g = Math.round(lerp(config.DORMANT_COLOR.g, config.ACTIVE_COLOR.g, this.colorProgress));
    const b = Math.round(lerp(config.DORMANT_COLOR.b, config.ACTIVE_COLOR.b, this.colorProgress));
    
    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${this.opacity})`;
    ctx.font = `${config.GRID_RESOLUTION * 0.8}px monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    
    // If morphing, show transition effect
    if (this.changeProgress > 0 && this.changeProgress < 1) {
      // Fade out current char
      ctx.globalAlpha = (1 - this.changeProgress) * this.opacity;
      ctx.fillText(this.char, 0, 0);
      
      // Fade in next char
      ctx.globalAlpha = this.changeProgress * this.opacity;
      ctx.fillText(this.nextChar, 0, 0);
      ctx.globalAlpha = 1;
    } else {
      ctx.fillText(this.char, 0, 0);
    }
    
    ctx.restore();
  }
}


// --- THE REACT HOOK ---
const useTokenGrid = (canvasId) => {
  const animationFrameId = useRef(null);
  const grid = useRef([]);

  useEffect(() => {
    const canvas = document.getElementById(canvasId);
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const setup = () => {
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.scale(dpr, dpr);
      
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      grid.current = [];
      for (let x = config.GRID_RESOLUTION / 2; x < width; x += config.GRID_RESOLUTION) {
        for (let y = config.GRID_RESOLUTION / 2; y < height; y += config.GRID_RESOLUTION) {
          grid.current.push(new Token(x, y));
        }
      }
    };

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;

      ctx.clearRect(0, 0, width, height);

      // Just draw all tokens statically
      grid.current.forEach(token => {
        token.draw(ctx);
      });

      animationFrameId.current = requestAnimationFrame(draw);
    };

    const handleResize = () => {
        cancelAnimationFrame(animationFrameId.current);
        setup();
        draw();
    };

    setup();
    draw();
    
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(animationFrameId.current);
      window.removeEventListener('resize', handleResize);
    };

  }, [canvasId]);
};

export default useTokenGrid;