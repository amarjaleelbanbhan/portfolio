import { useEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import { Landscape } from './Chapter';
import { drawProbe } from './probe';
import { scarf } from './wind';
import { atmosphere, drawOrbit } from './atmosphere';

const sourceWidth = 1672,
  sourceHeight = 941;

// Match the painting's object-fit in CSS pixels, including portrait crops.
// Use its actual intrinsic dimensions since the smaller file rounds the ratio.
export function mapFrame(width, height, photo, styles) {
  const ratio = photo.naturalWidth / photo.naturalHeight || sourceWidth / sourceHeight;
  const fit = styles.objectFit === 'contain' ? Math.min : Math.max;
  const h = fit(height, width / ratio),
    w = h * ratio;
  const [u, v] = styles.objectPosition.split(' ').map((n) => parseFloat(n) / 100);
  return [(width - w) * u, (height - h) * v, w / sourceWidth, h / sourceHeight];
}

export default function Horizon() {
  const layer = useRef(null);
  const probe = useRef(null);
  const paused = usePrefersReducedMotion();
  useEffect(() => {
    const canvas = layer.current;
    const ctx = canvas.getContext('2d');
    const link = probe.current;
    const frame = canvas.parentElement,
      photo = frame.querySelector('img');
    if (!ctx) return;
    const light =
      matchMedia('(pointer:coarse)').matches ||
      navigator.hardwareConcurrency < 5 ||
      navigator.connection?.saveData;
    const portrait = matchMedia('(max-aspect-ratio:11/10)');
    const rate = light ? 25 : 40;
    const fabric = scarf();
    let paintClouds, lastX, lastY;
    let width,
      height,
      dpr,
      projection,
      id,
      last = 0,
      clock = 0,
      visible = true;
    let px = 0,
      py = 0,
      tx = 0,
      ty = 0,
      scroll = 0,
      angle = 0,
      impulse = 0;

    function measure() {
      width = frame.clientWidth;
      height = frame.clientHeight;
      dpr = Math.min(devicePixelRatio || 1, light ? 1.5 : 1.8);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      projection = mapFrame(width, height, photo, getComputedStyle(photo));
      render(0);
    }
    function point(e) {
      const nx = e.clientX / innerWidth - 0.5;
      impulse = Math.min(1.3, impulse + Math.abs(nx - tx) * 2);
      tx = nx;
      ty = e.clientY / innerHeight - 0.5;
    }
    function render(dt) {
      if (!projection) return;
      clock += dt;
      const smooth = 1 - Math.exp(-dt * 5);
      px += (tx - px) * smooth;
      py += (ty - py) * smooth;
      const target = scrollY / innerHeight;
      scroll += (target - scroll) * smooth;
      const gust = Math.min(1.45, Math.abs(target - scroll) * 5 + impulse);
      impulse *= Math.exp(-dt * 3);
      angle += dt * (1 + gust * 1.15);
      const [ox, oy, sx, sy] = projection;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      ctx.save();
      ctx.translate(ox, oy);
      ctx.scale(sx, sy);
      if (!paused) {
        if (!paintClouds && clock > 0.15) paintClouds = atmosphere(light ? 196 : 320);
        paintClouds?.(ctx, -angle * 2.1 - scroll * 32 - px * 10);
        drawOrbit(ctx, -angle * 0.052 + px * 0.135 - scroll * 0.66, py * 0.017, light ? 115 : 206);
        fabric(ctx, clock, dt, Math.min(1.2, scroll + gust + px * 0.48));
      }
      ctx.restore();
      const stacked = width <= 760 || portrait.matches;
      const unit = Math.min(stacked ? 7.2 : 9.5, Math.max(5, width / 133));
      // Keep the tap target attached to the relay, even as it banks.
      const flight = paused ? 0 : Math.sin(clock * 0.42);
      let x =
        width * (stacked ? 0.7 : 0.414) +
        ((px * 36 + flight * 11) * unit) / 10 +
        scroll * width * (stacked ? -0.46 : 0.31);
      let y =
        height * (stacked ? 0.24 : 0.32) +
        ((py * 29 + Math.cos(clock * 0.65) * 9) * unit) / 10 +
        scroll * height * 0.27;
      if (dt && lastX !== undefined && link.matches(':hover,:focus-visible')) {
        x = lastX;
        y = lastY;
      }
      lastX = x;
      lastY = y;
      drawProbe(
        ctx,
        x,
        y,
        -0.38 + py * 0.32 + flight * 0.1 + scroll * 0.7,
        -0.39 + px * 0.69 + flight * 0.16,
        0.4 + py * 0.6,
        clock,
        unit,
      );
      link.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) translate(-50%,-50%)';
    }
    function tick(now) {
      if (now - last >= 1000 / rate - 1) {
        render(Math.min((now - last) / 1000, 0.055));
        last = now;
      }
      id = requestAnimationFrame(tick);
    }
    function resume() {
      cancelAnimationFrame(id);
      if (visible && !paused && !document.hidden) {
        last = performance.now();
        id = requestAnimationFrame(tick);
      }
    }
    const observer =
      window.IntersectionObserver &&
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        resume();
      });
    observer?.observe(frame);
    const resize = window.ResizeObserver && new ResizeObserver(measure);
    resize?.observe(frame);
    measure();
    resume();
    if (!paused) window.addEventListener('pointermove', point, { passive: true });
    window.addEventListener('resize', measure);
    photo.addEventListener('load', measure);
    document.addEventListener('visibilitychange', resume);
    return () => {
      cancelAnimationFrame(id);
      observer?.disconnect();
      resize?.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('pointermove', point);
      photo.removeEventListener('load', measure);
      document.removeEventListener('visibilitychange', resume);
    };
  }, [paused]);
  return (
    <div className="living-horizon">
      <Landscape name="horizon" priority />
      <canvas ref={layer} aria-hidden="true" />
      <a
        href="#story-systems"
        ref={probe}
        className="relay"
        aria-label="Trace a message through Emergency Mesh"
      >
        <span>Trace a message →</span>
      </a>
    </div>
  );
}
