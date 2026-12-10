// Lightweight Canvas 2D multi-burst celebratory confetti engine for CIVORA.

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  gravity: number;
  drag: number;
  shape: 'ribbon' | 'star' | 'circle';
  alpha: number;
  decay: number;
}

const CONFETTI_COLORS = [
  '#f59e0b', // amber-500
  '#10b981', // emerald-500
  '#0ea5e9', // sky-500
  '#f43f5e', // rose-500
  '#8b5cf6', // violet-500
  '#facc15', // yellow-400
  '#14b8a6', // teal-500
];

let activeCanvas: HTMLCanvasElement | null = null;
let activeRafId: number | null = null;
let particles: ConfettiParticle[] = [];

function spawnBurst(
  originX: number,
  originY: number,
  count: number,
  spreadDeg: number,
  baseAngleDeg: number,
  power: number,
) {
  const spreadRad = (spreadDeg * Math.PI) / 180;
  const baseRad = (baseAngleDeg * Math.PI) / 180;

  for (let i = 0; i < count; i += 1) {
    const angle = baseRad + (Math.random() - 0.5) * spreadRad;
    const speed = power * (0.48 + Math.random() * 0.72);
    const shapeRoll = Math.random();
    const shape: ConfettiParticle['shape'] =
      shapeRoll < 0.62 ? 'ribbon' : shapeRoll < 0.85 ? 'circle' : 'star';

    particles.push({
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      size: shape === 'ribbon' ? 7 + Math.random() * 6 : 5 + Math.random() * 5,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      rotation: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.24,
      gravity: 0.24 + Math.random() * 0.1,
      drag: 0.982,
      shape,
      alpha: 1,
      decay: 0.0085 + Math.random() * 0.0065,
    });
  }
}

function drawStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerRadius: number,
  rotation: number,
) {
  const spikes = 5;
  const innerRadius = outerRadius * 0.45;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i += 1) {
    const r = i % 2 === 0 ? outerRadius : innerRadius;
    const a = (i * Math.PI) / spikes;
    if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
    else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function ensureAnimationLoop() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;

  if (!activeCanvas) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '120';
    document.body.appendChild(canvas);
    activeCanvas = canvas;
  }

  const syncSize = () => {
    if (!activeCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = window.innerWidth;
    const height = window.innerHeight;
    if (activeCanvas.width !== Math.floor(width * dpr) || activeCanvas.height !== Math.floor(height * dpr)) {
      activeCanvas.width = Math.floor(width * dpr);
      activeCanvas.height = Math.floor(height * dpr);
    }
  };

  syncSize();

  if (activeRafId !== null) return;

  const tick = () => {
    if (!activeCanvas) {
      activeRafId = null;
      return;
    }

    syncSize();
    const ctx = activeCanvas.getContext('2d');
    if (!ctx) {
      activeRafId = null;
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    const nextParticles: ConfettiParticle[] = [];

    for (let i = 0; i < particles.length; i += 1) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.vr;
      p.alpha -= p.decay;

      if (p.alpha <= 0.02 || p.y > window.innerHeight + 60) {
        continue;
      }

      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha));
      ctx.fillStyle = p.color;

      if (p.shape === 'ribbon') {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        const tilt = Math.cos(p.rotation * 1.8);
        ctx.fillRect(-p.size * 0.5, -p.size * 0.28 * tilt, p.size, Math.max(2.5, p.size * 0.52 * Math.abs(tilt)));
      } else if (p.shape === 'circle') {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 0.42, 0, Math.PI * 2);
        ctx.fill();
      } else {
        drawStar(ctx, p.x, p.y, p.size * 0.65, p.rotation);
      }
      ctx.restore();

      nextParticles.push(p);
    }

    particles = nextParticles;

    if (particles.length > 0) {
      activeRafId = window.requestAnimationFrame(tick);
    } else {
      activeRafId = null;
      if (activeCanvas && activeCanvas.parentNode) {
        activeCanvas.parentNode.removeChild(activeCanvas);
      }
      activeCanvas = null;
    }
  };

  activeRafId = window.requestAnimationFrame(tick);
}

export function launchCelebrationConfetti(intensity: 'standard' | 'grand' = 'standard') {
  if (typeof window === 'undefined') return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const w = window.innerWidth;
  const h = window.innerHeight;

  if (intensity === 'grand') {
    spawnBurst(w * 0.5, h * 0.58, 70, 120, -90, 15.5);
    spawnBurst(w * 0.14, h * 0.72, 48, 70, -60, 16);
    spawnBurst(w * 0.86, h * 0.72, 48, 70, -120, 16);
    ensureAnimationLoop();

    window.setTimeout(() => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      spawnBurst(cw * 0.3, ch * 0.42, 45, 110, -85, 13.5);
      spawnBurst(cw * 0.7, ch * 0.42, 45, 110, -95, 13.5);
      ensureAnimationLoop();
    }, 280);

    window.setTimeout(() => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      spawnBurst(cw * 0.5, ch * 0.32, 55, 140, -90, 12);
      ensureAnimationLoop();
    }, 620);
  } else {
    spawnBurst(w * 0.25, h * 0.68, 34, 72, -68, 13.5);
    spawnBurst(w * 0.75, h * 0.68, 34, 72, -112, 13.5);
    ensureAnimationLoop();
  }
}
