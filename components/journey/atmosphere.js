// World coordinates are tied to the 1672 × 941 landscape. Everything moving is
// projected from its own geometry, with the painting left intact underneath.
const TAU = Math.PI * 2;
const clamp = (v) => Math.min(1, Math.max(0, v));

function makeWeather() {
  const grid = new Float32Array(256 * 256);
  let seed = 14;
  for (let i = 0; i < grid.length; i++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    grid[i] = seed / 4294967296 - 0.5;
  }
  function noise(x, y, period) {
    const i = Math.floor(x),
      j = Math.floor(y);
    const u = x - i,
      v = y - j;
    const a = u * u * (3 - 2 * u),
      b = v * v * (3 - 2 * v);
    const left = i & (period - 1),
      right = (i + 1) & (period - 1);
    const row = (j & 255) * 256,
      next = ((j + 1) & 255) * 256;
    return (
      (grid[row + left] * (1 - a) + grid[row + right] * a) * (1 - b) +
      (grid[next + left] * (1 - a) + grid[next + right] * a) * b
    );
  }
  // Periodic, folded bands. Longitude wraps without a seam.
  const texture = new Float32Array(512 * 256);
  for (let j = 0; j < 256; j++)
    for (let i = 0; i < 512; i++) {
      const u = i / 64,
        v = j / 11;
      const t = v + 1.4 * noise(u, v * 0.42, 8) + 0.35 * noise(u * 4, v * 2, 32);
      const f =
        noise(u * 2, t, 16) +
        0.48 * noise(u * 4, t * 3, 32) +
        0.26 * noise(u * 16, t * 8, 128) +
        0.12 * noise(u * 32, v * 16, 256);
      texture[512 * j + i] = Math.min(1, f * 1.45 + 0.09 * Math.sin(t * 8));
    }
  return texture;
}

// Orthographic rays intersect a sphere. Store the visible hit points once so
// even phones without WebGL only sample and shade the moving longitude each frame.
export function atmosphere(size) {
  const layer = document.createElement('canvas');
  layer.width = layer.height = size;
  const ctx = layer.getContext('2d');
  const pixels = ctx.createImageData(size, size),
    rgba = pixels.data;
  const lookup = new Float32Array(size * size * 4);
  const texture = makeWeather();
  let end = 0;
  for (let j = 0; j < size; j++)
    for (let i = 0; i < size; i++) {
      const x = ((i + 0.5) * 2) / size - 1,
        y = ((j + 0.5) * 2) / size - 1;
      const zz = 1 - x * x - y * y;
      if (zz <= 0) continue;
      const z = Math.sqrt(zz);
      const latitude = y * 0.95 + x * 0.31225;
      const longitude = Math.atan2(x * 0.95 - y * 0.31225, z);
      const light = clamp(0.52 - 0.6 * x + 0.26 * y);
      // The near edge of the ring and the hiker occlude the moving cloud shell.
      const ring = clamp((Math.abs(latitude - 0.121) - 0.05) * 12);
      const ridge = clamp((0.86 - y - 0.34 * clamp((x + 0.03) * 7)) * 10);
      const visibility = clamp(z * 4) * ring * ridge * light;
      if (visibility < 0.01) continue;
      lookup[end++] = (j * size + i) * 4;
      lookup[end++] = 256 + (longitude * 512) / TAU;
      lookup[end++] = Math.floor(128 + (Math.asin(latitude) * 254) / Math.PI) * 512;
      lookup[end++] = visibility;
    }
  return (context, angle) => {
    for (let k = 0; k < end; k += 4) {
      const at = lookup[k],
        u = lookup[k + 1] + angle,
        row = lookup[k + 2];
      const column = Math.floor(u),
        fraction = u - column;
      const n =
        texture[row + (column & 511)] * (1 - fraction) + texture[row + ((column + 1) & 511)] * fraction;
      const bright = n > 0;
      rgba[at] = bright ? 231 : 4;
      rgba[at + 1] = bright ? 247 : 23;
      rgba[at + 2] = bright ? 214 : 21;
      rgba[at + 3] = Math.abs(n) * lookup[k + 3] * (bright ? 122 : 94);
    }
    ctx.putImageData(pixels, 0, 0);
    context.drawImage(layer, 845, -19, 670, 670);
  };
}

// Elliptical projection of debris in one inclined orbital plane. Depth controls
// occultation, apparent scale and the direction of the light on each facet.
export function drawOrbit(ctx, phase, pitch, count) {
  for (let i = 0; i < count; i++) {
    const r = 513 + ((i * 91) % 173),
      a = 2.399963 * i + phase * Math.pow(600 / r, 1.5);
    const x = Math.cos(a) * r,
      z = Math.sin(a) * r,
      y = z * (0.072 + pitch) + Math.sin(i * 11) * 13;
    const dx = 0.95 * x + 0.31225 * y,
      dy = 0.95 * y - 0.31225 * x;
    if (z < 0 && dx * dx + dy * dy < 338 * 338) continue;
    const size = (i % 23 === 0 ? 6.8 : i % 6 === 0 ? 2.5 : 1.08) * (0.9 + (0.48 * z) / r);
    ctx.save();
    ctx.translate(1180 + dx, 307 + dy);
    ctx.rotate(phase * 4 + i);
    ctx.globalAlpha = 0.66 + 0.28 * (z / r);
    if (size < 2) {
      ctx.fillStyle = i % 7 ? '#fff9dc' : '#ffcf91';
      ctx.fillRect(-size, -size * 0.5, 2 * size, size);
    } else {
      const poly = [
        [1.1, 0],
        [0.4, 0.87],
        [-0.64, 0.68],
        [-1, -0.22],
        [-0.2, -0.93],
        [0.68, -0.72],
      ];
      ctx.scale(size, size);
      for (let n = 0; n < 6; n++) {
        const light = Math.max(0, Math.cos(phase * 4 + i + n * 1.047 - 2.96));
        const c = 22 + 160 * light;
        ctx.fillStyle = 'rgb(' + c + ',' + (c + 14) + ',' + (c + 6) + ')';
        ctx.beginPath();
        ctx.moveTo(-0.2, -0.28);
        ctx.lineTo(...poly[n]);
        ctx.lineTo(...poly[(n + 1) % 6]);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  }
}
