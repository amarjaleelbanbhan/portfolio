// Two tapered lengths of wool share a fixed point at the shoulder. Each link
// has velocity, a distance constraint and a small out-of-plane component.
const chains = [
  [81, 12, 0.23],
  [69, 8, 0.56],
];
const links = 18;
const pins = [1280, 537];
const newChain = (length, slope) =>
  Array.from({ length: links + 1 }, (_, i) => {
    const d = (length * i) / links;
    return { x: d * Math.cos(slope), y: d * Math.sin(slope), z: 0, vx: 0, vy: 0, vz: 0 };
  });

function advance(nodes, length, slope, t, dt, gust) {
  // Subdivide large frames and cap elapsed time after a hidden tab.
  const steps = Math.ceil(dt * 90);
  for (let k = 0; k < steps; k++) {
    const step = dt / steps;
    let gx = 0,
      gy = 0,
      gz = 0;
    for (let i = 1; i <= links; i++) {
      const p = nodes[i],
        f = i / links;
      const phase = 3.8 * t - 6 * f + slope * 2.1;
      const elevation =
        slope +
        0.12 * f * Math.cos(phase * 1.8) +
        0.28 * Math.sin(phase) +
        0.13 * Math.sin(2.25 * t) -
        gust * 0.24;
      const twist = 0.14 * Math.sin(phase + 0.3) * f;
      const prev = nodes[i - 1];
      const rest = length / links;
      const damp = Math.exp(-step * 29);
      gx += Math.cos(elevation) * rest;
      gy += Math.sin(elevation) * rest;
      gz += twist * rest;
      p.vx = p.vx * damp + (gx - p.x) * step * 560;
      p.vy = p.vy * damp + (gy - p.y) * step * 560;
      p.vz = p.vz * damp + (gz - p.z) * step * 560;
      p.x += p.vx * step;
      p.y += p.vy * step;
      p.z += p.vz * step;
      const ratio = rest / Math.hypot(p.x - prev.x, p.y - prev.y, p.z - prev.z);
      p.x = prev.x + (p.x - prev.x) * ratio;
      p.y = prev.y + (p.y - prev.y) * ratio;
      p.z = prev.z + (p.z - prev.z) * ratio;
    }
  }
}

function weave(ctx, nodes, width, t, front) {
  const cloth = nodes.map((p, i) => {
    const f = i / links;
    const q = nodes[Math.max(0, i - 1)],
      next = nodes[Math.min(i + 1, links)];
    const turn = Math.atan2(next.y - q.y, next.x - q.x);
    const twist = 0.68 * Math.sin(f * 8 - t * 4) + p.z * 0.15;
    const span = width * (0.55 - 0.29 * f + 0.12 * Math.sin(f * Math.PI)) * Math.cos(twist);
    return {
      x: p.x,
      y: p.y,
      sx: -Math.sin(turn) * span,
      sy: Math.cos(turn) * span,
      light: Math.sin(twist) * 0.17,
    };
  });
  function point(p, f) {
    return [p.x + f * p.sx, p.y + f * p.sy];
  }
  const bands = [-1, -0.78, -0.48, 0.26, 0.46, 0.86, 1];
  for (let i = 1; i < cloth.length; i++) {
    const a = cloth[i - 1],
      b = cloth[i];
    for (let j = 1; j < bands.length; j++) {
      const l = (front ? 0.84 : 0.55) * ([1.36, 1.04, 0.85, 1.06, 0.67, 0.52][j - 1] + b.light);
      const pigment =
        'rgb(' + Math.floor(180 * l) + ',' + Math.floor(77 * l) + ',' + Math.floor(29 * l) + ')';
      ctx.beginPath();
      ctx.moveTo(...point(a, bands[j - 1]));
      ctx.lineTo(...point(b, bands[j - 1]));
      ctx.lineTo(...point(b, bands[j]));
      ctx.lineTo(...point(a, bands[j]));
      ctx.closePath();
      ctx.strokeStyle = ctx.fillStyle = pigment;
      ctx.lineWidth = 0.44;
      ctx.stroke();
      ctx.fill();
    }
  }
  const tip = cloth.at(-1),
    prev = cloth.at(-2);
  ctx.strokeStyle = front ? '#be6233' : '#723014';
  ctx.lineWidth = 0.84;
  for (let n = -2; n <= 2; n++) {
    const [x, y] = point(tip, n * 0.42),
      d = 1.25 + (n % 2) * 0.44;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + (tip.x - prev.x) * d,
      y + (tip.y - prev.y) * d + Math.sin(t * 6 + n) * 2,
      x + (tip.x - prev.x) * d + 3,
      y + (tip.y - prev.y) * d + 1.5,
    );
    ctx.stroke();
  }
}

// A small, distant ridge lies between the cloth and the painted background.
function distantRidge(ctx) {
  const haze = ctx.createLinearGradient(1290, 535, 1304, 596);
  haze.addColorStop(0, '#32695b');
  haze.addColorStop(0.52, '#75a28b');
  haze.addColorStop(1, '#aed0ac');
  ctx.fillStyle = haze;
  ctx.beginPath();
  ctx.moveTo(1280, 535);
  ctx.lineTo(1312, 545);
  ctx.lineTo(1347, 550);
  ctx.lineTo(1359, 570);
  ctx.lineTo(1340, 589);
  ctx.lineTo(1320, 591);
  ctx.lineTo(1298, 571);
  ctx.lineTo(1290, 550);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#bcd4c5';
  ctx.beginPath();
  ctx.moveTo(1300, 601);
  ctx.lineTo(1308, 590);
  ctx.lineTo(1318, 587);
  ctx.lineTo(1326, 581);
  ctx.lineTo(1333, 583);
  ctx.lineTo(1348, 571);
  ctx.lineTo(1355, 568);
  ctx.lineTo(1344, 589);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#619692';
  ctx.beginPath();
  ctx.moveTo(1330, 593);
  ctx.lineTo(1349, 573);
  ctx.lineTo(1341, 584);
  ctx.lineTo(1350, 578);
  ctx.lineTo(1343, 589);
  ctx.closePath();
  ctx.fill();
}

export function scarf() {
  const lengths = chains.map(([length, , slope]) => newChain(length, slope));
  return (ctx, t, dt, gust) => {
    ctx.save();
    distantRidge(ctx);
    ctx.translate(...pins);
    for (let i = chains.length - 1; i >= 0; i--) {
      const [length, width, slope] = chains[i];
      advance(lengths[i], length, slope, t, dt, gust);
      weave(ctx, lengths[i], width, t, i === 0);
    }
    ctx.restore();
  };
}
