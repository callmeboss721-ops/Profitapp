/**
 * CE EMPIRE v10 — 60fps VFX & Motion Engine (Zero-Dependency TypeScript/JS)
 * Works seamlessly in React, Next.js, Vite, and Vanilla HTML.
 */

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  decay: number;
  rot: number;
  vrot: number;
}

/** Trigger a 24K Gold & Emerald celebration burst at (x, y) viewport coordinates */
export function triggerGoldCelebration(x?: number, y?: number, count = 58): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

  const canvas = document.createElement('canvas');
  const width = window.innerWidth;
  const height = window.innerHeight;
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  canvas.setAttribute('aria-hidden', 'true');
  canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9999;';
  canvas.width = Math.round(width * pixelRatio);
  canvas.height = Math.round(height * pixelRatio);
  document.body.appendChild(canvas);

  const ctx = canvas.getContext('2d');
  if (!ctx) { canvas.remove(); return; }
  ctx.scale(pixelRatio, pixelRatio);

  const ox = x ?? width / 2;
  const oy = y ?? height * 0.45;
  const palette = ['#f5e08e', '#d4af37', '#3fe0ff', '#44d895', '#ffffff'];
  const safeCount = Math.max(1, Math.min(Math.floor(count), 120));
  const particles: Array<Particle & { shape: number }> = Array.from({ length: safeCount }, (_, index) => {
    const angle = Math.random() * Math.PI * 2;
    const speed = 2.4 + Math.random() * 6.4;
    const color = palette[Math.floor(Math.random() * palette.length)];
    return {
      x: ox,
      y: oy,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 2.2,
      size: 2.5 + Math.random() * 4.5,
      color,
      alpha: 1,
      decay: 0.012 + Math.random() * 0.008,
      rot: Math.random() * Math.PI,
      vrot: (Math.random() - 0.5) * 0.24,
      shape: index % 4,
    };
  });

  if (navigator.vibrate) {
    try { navigator.vibrate([12, 30, 18]); } catch {}
  }

  let rafId = 0;
  let previousTime = 0;
  const step = (now: number) => {
    const delta = previousTime ? Math.min((now - previousTime) / 16.67, 2) : 1;
    previousTime = now;
    ctx.clearRect(0, 0, width, height);
    let alive = 0;

    for (const p of particles) {
      p.x += p.vx * delta;
      p.y += p.vy * delta;
      p.vy += 0.16 * delta;
      p.vx *= Math.pow(0.985, delta);
      p.alpha -= p.decay * delta;
      p.rot += p.vrot * delta;
      if (p.alpha <= 0) continue;
      alive++;

      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.shadowBlur = p.shape === 3 ? 13 : 7;
      ctx.shadowColor = p.color;
      if (p.shape === 0) {
        ctx.beginPath();
        ctx.arc(0, 0, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.shape === 3) {
        ctx.fillRect(-p.size * 0.2, -p.size, p.size * 0.4, p.size * 2);
      } else {
        ctx.fillRect(-p.size / 2, -p.size / 2, p.shape === 1 ? p.size : p.size * 0.55, p.size * 0.68);
      }
      ctx.restore();
    }

    if (alive > 0) rafId = requestAnimationFrame(step);
    else { cancelAnimationFrame(rafId); canvas.remove(); }
  };
  rafId = requestAnimationFrame(step);
}

/** Tactile tap ripple + optional subtle mobile vibration */
export function triggerHapticRipple(clientX: number, clientY: number, color = 'rgba(63, 224, 255, 0.55)'): void {
  if (typeof document === 'undefined') return;
  const dot = document.createElement('div');
  dot.className = 'ce-tap-ripple';
  dot.style.left = `${clientX}px`;
  dot.style.top = `${clientY}px`;
  dot.style.border = `2px solid ${color}`;
  dot.style.boxShadow = `0 0 18px ${color}`;
  document.body.appendChild(dot);
  if (navigator.vibrate) {
    try { navigator.vibrate(10); } catch {}
  }
  setTimeout(() => dot.remove(), 600);
}

/** Smooth odometer count-up for THB currency displays */
export function animateCounter(
  el: HTMLElement,
  from: number,
  to: number,
  duration = 520,
  formatter: (n: number) => string = (n) => '฿' + Math.round(n).toLocaleString('en-US')
): void {
  const start = performance.now();
  const frame = (now: number) => {
    const t = Math.min(1, (now - start) / duration);
    const eased = 1 - Math.pow(1 - t, 3);
    el.textContent = formatter(from + (to - from) * eased);
    if (t < 1) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

/** Attach 3D perspective tilt on pointer move for luxury cards & 3D icons */
export function attach3DTilt(el: HTMLElement, maxDeg = 11): () => void {
  const onMove = (e: PointerEvent) => {
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width - 0.5;
    const py = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `perspective(700px) rotateX(${(-py * maxDeg).toFixed(2)}deg) rotateY(${(px * maxDeg).toFixed(2)}deg) scale(1.015)`;
  };
  const onLeave = () => {
    el.style.transform = 'perspective(700px) rotateX(0deg) rotateY(0deg) scale(1)';
  };
  el.addEventListener('pointermove', onMove);
  el.addEventListener('pointerleave', onLeave);
  return () => {
    el.removeEventListener('pointermove', onMove);
    el.removeEventListener('pointerleave', onLeave);
  };
}
