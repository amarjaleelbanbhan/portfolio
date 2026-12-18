import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';

// Points live in camera space. All pointer and scroll changes are integrated in
// the render loop, so navigation and typing never cause React frame updates.
export default function ParticleNetwork({ chapter }) {
  const surface = useRef(null);
  const moving = useRef(0);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    moving.current = 0.64;
  }, [chapter]);

  useEffect(() => {
    const canvas = surface.current;
    const context = canvas.getContext('2d', { alpha: true });
    if (!context) return;
    const light =
      matchMedia('(pointer:coarse)').matches ||
      navigator.hardwareConcurrency < 5 ||
      navigator.connection?.saveData;
    const fps = light ? 24 : 45;
    let w,
      h,
      scale,
      id,
      last = 0,
      clock = 0,
      x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      sy = 0;
    const stars = Array.from({ length: light ? 106 : 320 }, () => ({
      x: Math.random() * 2.5 - 1.25,
      y: Math.random() * 2.5 - 1.25,
      z: Math.random() * 1.85 + 0.15,
      a: Math.random() * Math.PI * 2,
      r: Math.random() * 0.87 + 0.19,
    }));
    function resize() {
      w = innerWidth;
      h = innerHeight;
      scale = Math.min(devicePixelRatio || 1, light ? 1.15 : 1.65);
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      context.setTransform(scale, 0, 0, scale, 0, 0);
      if (reduced) draw(0);
    }
    function pointer(e) {
      tx = e.clientX / w - 0.5;
      ty = e.clientY / h - 0.5;
    }
    function draw(dt) {
      const surge = Math.min(0.82, Math.abs(scrollY - sy) / Math.max(180, h * 0.38));
      const speed = reduced ? 0 : Math.max(moving.current, surge);
      moving.current *= Math.exp(-dt * 5);
      clock += dt;
      x += (tx - x) * dt * 3.5;
      y += (ty - y) * dt * 3.5;
      sy += (scrollY - sy) * Math.min(dt * 6, 1);
      context.clearRect(0, 0, w, h);
      context.fillStyle = '#fff8d7';
      context.strokeStyle = '#d4f1cf';
      for (const p of stars) {
        p.z -= dt * (0.021 + speed * (scrollY < sy ? -0.65 : 1));
        if (p.z > 2) p.z -= 1.85;
        if (p.z < 0.15) p.z += 1.85;
        const k = 1 / p.z;
        const u = ((p.x * w) / 2 - x * 72) * k;
        const v = ((p.y * h) / 2 - y * 54 - (scrollY - sy) * 0.095) * k;
        const px = w * 0.5 + u,
          py = h * 0.48 + v;
        if (px < 0 || px > w || py < 0 || py > h) continue;
        const radius = Math.min(1.7, p.r * (0.4 + k * 0.56));
        const alpha =
          (0.53 + 0.29 * Math.cos(p.a + clock * 0.67)) * Math.min(1, (p.z - 0.15) * 4, (2 - p.z) * 4);
        context.globalAlpha = alpha;
        context.beginPath();
        context.arc(px, py, radius, 0, 2 * Math.PI);
        context.fill();
        if (speed > 0.12) {
          context.beginPath();
          context.moveTo(px, py);
          context.lineTo(px - u * speed * 0.046, py - v * speed * 0.046);
          context.globalAlpha = alpha * speed;
          context.stroke();
        }
        if (radius > 1.17) {
          context.globalAlpha = alpha * 0.13;
          context.beginPath();
          context.arc(px, py, radius * 2.5, 0, Math.PI * 2);
          context.fill();
        }
      }
    }
    function frame(now) {
      if (now - last >= 1000 / fps - 1) {
        draw(Math.min((now - last) / 1000, 0.06));
        last = now;
      }
      id = requestAnimationFrame(frame);
    }
    function resume() {
      cancelAnimationFrame(id);
      if (!document.hidden && !reduced) id = requestAnimationFrame(frame);
    }
    resize();
    resume();
    if (!reduced && !light) window.addEventListener('pointermove', pointer);
    window.addEventListener('resize', resize);
    document.addEventListener('visibilitychange', resume);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [reduced]);

  return <canvas ref={surface} aria-hidden="true" className="starscape" />;
}
