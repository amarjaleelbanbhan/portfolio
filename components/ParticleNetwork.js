'use client';

import { useEffect, useRef } from 'react';
import { quickDeviceTier } from '@/lib/deviceTier';

const PARTICLE_COUNT = 90;

/**
 * Particle count for a device tier.
 *
 * Weak devices get a thinner field, never an empty one: the ambient network is
 * part of the site's identity, so it is adapted rather than switched off. The
 * floor keeps the connection lines meaningful — below roughly 30 particles the
 * network reads as scattered dots instead of a graph.
 */
function countForTier(tier) {
  if (tier >= 2) return PARTICLE_COUNT;
  if (tier === 1) return Math.round(PARTICLE_COUNT * 0.5);
  return 30;
}
const MAX_CONNECT_DIST = 150;
const MOUSE_RADIUS = 140;
const PARALLAX_STRENGTH = 26; // px of drift at full depth

const COLORS = [
  [145, 169, 247],   // neon-cyan
  [186, 196, 223],    // neon-green
  [108, 123, 169],   // neon-magenta
  [145, 169, 247],   // cyan weighted higher
  [145, 169, 247],
];

class Particle {
  constructor(w, h) {
    this.w = w;
    this.h = h;
    this.reset();
  }

  reset() {
    this.x = Math.random() * this.w;
    this.y = Math.random() * this.h;
    // Depth: 0 (far, small/slow) → 1 (near, large/fast). Drives size, speed, parallax.
    this.depth = Math.random();
    const speed = 0.18 + this.depth * 0.34;
    this.vx = (Math.random() - 0.5) * speed;
    this.vy = (Math.random() - 0.5) * speed;
    this.baseR = 0.6 + this.depth * 1.9;
    this.r = this.baseR;
    const c = COLORS[Math.floor(Math.random() * COLORS.length)];
    this.rgb = c;
    this.alpha = Math.random() * 0.45 + 0.25;
    this.twinkleSpeed = Math.random() * 0.012 + 0.004;
    this.twinkleDir = Math.random() > 0.5 ? 1 : -1;
    // Organic drift phase
    this.phase = Math.random() * Math.PI * 2;
    this.driftAmp = 0.05 + Math.random() * 0.12;
    // Rendered (parallax-adjusted) coords
    this.rx = this.x;
    this.ry = this.y;
  }

  update(mouse, t, px, py) {
    // Gentle organic float layered on top of linear velocity
    this.x += this.vx + Math.sin(t * 0.4 + this.phase) * this.driftAmp;
    this.y += this.vy + Math.cos(t * 0.35 + this.phase) * this.driftAmp;

    if (this.x < 0) { this.x = 0; this.vx *= -1; }
    if (this.x > this.w) { this.x = this.w; this.vx *= -1; }
    if (this.y < 0) { this.y = 0; this.vy *= -1; }
    if (this.y > this.h) { this.y = this.h; this.vy *= -1; }

    // Twinkling
    this.alpha += this.twinkleSpeed * this.twinkleDir;
    if (this.alpha > 0.75) { this.alpha = 0.75; this.twinkleDir = -1; }
    if (this.alpha < 0.1)  { this.alpha = 0.1;  this.twinkleDir = 1;  }

    // Mouse interaction — gentle repulsion
    if (mouse.x !== null) {
      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const d2 = dx * dx + dy * dy;
      const rr = MOUSE_RADIUS * MOUSE_RADIUS;
      if (d2 < rr && d2 > 0) {
        const d = Math.sqrt(d2);
        const force = ((MOUSE_RADIUS - d) / MOUSE_RADIUS) * 0.025;
        this.x += (dx / d) * force * MOUSE_RADIUS;
        this.y += (dy / d) * force * MOUSE_RADIUS;
      }
    }

    // Depth parallax (render-only offset; keeps sim stable)
    this.rx = this.x + px * this.depth;
    this.ry = this.y + py * this.depth;
  }

  draw(ctx) {
    const [r, g, b] = this.rgb;
    ctx.beginPath();
    ctx.arc(this.rx, this.ry, this.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${r},${g},${b},${this.alpha})`;
    ctx.fill();

    // Soft glow
    const grad = ctx.createRadialGradient(this.rx, this.ry, 0, this.rx, this.ry, this.r * 4);
    grad.addColorStop(0, `rgba(${r},${g},${b},${this.alpha * 0.4})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.beginPath();
    ctx.arc(this.rx, this.ry, this.r * 4, 0, Math.PI * 2);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

export default function ParticleNetwork() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // Synchronous and browser-safe, so it can be read here without a re-render.
    const particleCount = countForTier(quickDeviceTier());

    let animId;
    let particles = [];
    let cssW = 0;
    let cssH = 0;
    let running = true;
    const mouse = { x: null, y: null };
    // Smoothed parallax offset (eased toward pointer)
    const par = { x: 0, y: 0, tx: 0, ty: 0 };

    function resize() {
      // A full-viewport canvas at 3x on a phone is nine times the fill rate of
      // 1x for an ambient effect nobody inspects pixel by pixel. Tier 2 keeps
      // 2x; everything else is capped at 1.5.
      const dprCeiling = quickDeviceTier() >= 2 ? 2 : 1.5;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCeiling);
      cssW = window.innerWidth;
      cssH = window.innerHeight;
      canvas.width = Math.floor(cssW * dpr);
      canvas.height = Math.floor(cssH * dpr);
      canvas.style.width = cssW + 'px';
      canvas.style.height = cssH + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      particles = Array.from({ length: particleCount }, () => new Particle(cssW, cssH));
    }

    function onMouseMove(e) {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      // Parallax target: pointer offset from viewport center, normalized
      par.tx = ((e.clientX / cssW) - 0.5) * -PARALLAX_STRENGTH;
      par.ty = ((e.clientY / cssH) - 0.5) * -PARALLAX_STRENGTH;
    }
    function onMouseLeave() {
      mouse.x = null;
      mouse.y = null;
      par.tx = 0;
      par.ty = 0;
    }

    // Debounced resize to avoid mobile URL-bar thrash
    let resizeTimer;
    function onResize() {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(resize, 150);
    }

    resize();
    window.addEventListener('resize', onResize);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseleave', onMouseLeave);

    function drawConnections() {
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.rx - b.rx;
          const dy = a.ry - b.ry;
          const d2 = dx * dx + dy * dy;

          if (d2 < MAX_CONNECT_DIST * MAX_CONNECT_DIST) {
            const d = Math.sqrt(d2);
            const opacity = (1 - d / MAX_CONNECT_DIST) * 0.22;
            const [r, g, bb] = a.rgb;
            ctx.beginPath();
            ctx.moveTo(a.rx, a.ry);
            ctx.lineTo(b.rx, b.ry);
            ctx.strokeStyle = `rgba(${r},${g},${bb},${opacity})`;
            ctx.lineWidth = 0.6;
            ctx.stroke();
          }
        }
      }
    }

    // Mouse-to-nearby particle connections
    function drawMouseConnections() {
      if (mouse.x === null) return;
      for (const p of particles) {
        const dx = p.rx - mouse.x;
        const dy = p.ry - mouse.y;
        const d = Math.sqrt(dx * dx + dy * dy);
        if (d < MOUSE_RADIUS) {
          const opacity = (1 - d / MOUSE_RADIUS) * 0.5;
          const [r, g, b] = p.rgb;
          ctx.beginPath();
          ctx.moveTo(mouse.x, mouse.y);
          ctx.lineTo(p.rx, p.ry);
          ctx.strokeStyle = `rgba(${r},${g},${b},${opacity})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }
    }

    function renderFrame(t) {
      // Ease parallax toward target for buttery motion
      par.x += (par.tx - par.x) * 0.06;
      par.y += (par.ty - par.y) * 0.06;
      ctx.clearRect(0, 0, cssW, cssH);
      for (const p of particles) { p.update(mouse, t, par.x, par.y); p.draw(ctx); }
      drawConnections();
      drawMouseConnections();
    }

    function animate(now) {
      const t = now / 1000;
      renderFrame(t);
      animId = requestAnimationFrame(animate);
    }

    // The field is ambient, so it must never compete with the page appearing.
    // Started on mount it ran through hydration and first paint, and at 90
    // particles the O(n^2) connection pass is the largest repeating cost on
    // every route — including the ones with no 3D at all, which were the
    // slowest of the lot. Waiting for an idle moment after load costs the
    // visitor nothing: the first second of a page is for reading it.
    let startHandle = null;
    function begin() {
      if (reduceMotion) {
        // Single static frame — no animation loop, no motion.
        for (const p of particles) { p.rx = p.x; p.ry = p.y; }
        renderFrame(0);
      } else {
        animId = requestAnimationFrame(animate);
      }
    }
    const deferStart = () => {
      startHandle = typeof requestIdleCallback === 'function'
        ? requestIdleCallback(begin, { timeout: 2000 })
        : setTimeout(begin, 400);
    };
    if (document.readyState === 'complete') deferStart();
    else window.addEventListener('load', deferStart, { once: true });

    // Pause the loop when the tab is hidden (saves battery/CPU)
    function onVisibility() {
      if (document.hidden) {
        if (running && !reduceMotion) { cancelAnimationFrame(animId); running = false; }
      } else if (!running && !reduceMotion) {
        running = true;
        animId = requestAnimationFrame(animate);
      }
    }
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('load', deferStart);
      if (startHandle !== null) {
        if (typeof cancelIdleCallback === 'function') cancelIdleCallback(startHandle);
        clearTimeout(startHandle);
      }
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseleave', onMouseLeave);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="ambient-canvas"
      style={{ opacity: 0.6 }}
      aria-hidden="true"
    />
  );
}
