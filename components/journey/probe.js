// The small relay is a link to the phone-to-phone message walkthrough.
// All its vertices are in model space. Project the two wings, body, lens
// and antenna separately, so the foreshortening responds to the pointer.
export function drawProbe(ctx, x, y, bank, yaw, pitch, time, scale) {
  const sin = Math.sin,
    cos = Math.cos;
  const project = (u, v, w) => {
    const a = u * cos(yaw) + w * sin(yaw),
      b = w * cos(yaw) - u * sin(yaw);
    const c = v * cos(pitch) - b * sin(pitch),
      d = v * sin(pitch) + b * cos(pitch);
    const f = (scale * 14) / (14 - d);
    return [x + (a * cos(bank) - c * sin(bank)) * f, y + (a * sin(bank) + c * cos(bank)) * f];
  };
  function path(vertices, color, fill, width = 1) {
    ctx.beginPath();
    vertices.forEach(([u, v, w = 0], i) => {
      const xy = project(u, v, w);
      if (i === 0) ctx.moveTo(...xy);
      else ctx.lineTo(...xy);
    });
    if (fill) {
      ctx.closePath();
      ctx.fillStyle = fill;
      ctx.fill();
    }
    ctx.lineWidth = width;
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  function circle(r, z, fill) {
    path(
      Array.from({ length: 16 }, (_, i) => [cos((i * Math.PI) / 8) * r, sin((i * Math.PI) / 8) * r, z]),
      '#cdcfb3',
      fill,
      0.64,
    );
  }
  ctx.save();
  ctx.lineJoin = 'round';
  for (const side of [-1, 1]) {
    const a = side * 1.27,
      b = side * 4.02;
    path(
      [
        [0, 0, 0],
        [a, 0, 0],
      ],
      '#ddb077',
      null,
      2,
    );
    path(
      [
        [a, -0.74, 0],
        [b, -0.74, 0],
        [b, 0.74, 0],
        [a, 0.74, 0],
      ],
      '#788f82',
      '#153734',
      1.15,
    );
    for (let i = 1; i < 6; i++) {
      const u = a + ((b - a) * i) / 6;
      path(
        [
          [u, -0.74, 0],
          [u, 0.74, 0],
        ],
        i === 3 ? '#727963' : '#71a89c',
        null,
        i === 3 ? 1 : 0.53,
      );
    }
    path(
      [
        [a, 0, 0],
        [b, 0, 0],
      ],
      '#617365',
      null,
      0.62,
    );
    path(
      [
        [a, -0.74, 0],
        [b, -0.74, 0],
      ],
      '#cebd95',
      null,
      0.89,
    );
  }
  path(
    [
      [0, -0.6, -0.25],
      [0.26, -1.64, -0.25],
    ],
    '#c5ddc2',
  );
  path(
    [
      [-0.5, -0.72, -0.7],
      [0.5, -0.72, -0.7],
      [0.67, -0.59, 0.54],
      [-0.67, -0.59, 0.54],
    ],
    '#a3b098',
    '#304b46',
  );
  path(
    [
      [0.52, -0.72, -0.7],
      [0.52, 0.72, -0.7],
      [0.67, 0.59, 0.54],
      [0.67, -0.59, 0.54],
    ],
    '#5a736d',
    '#253535',
  );
  path(
    [
      [-0.67, -0.59, 0.54],
      [0.67, -0.59, 0.54],
      [0.67, 0.59, 0.54],
      [-0.67, 0.59, 0.54],
    ],
    '#e9d5ac',
    '#a6602a',
  );
  circle(0.47, 0.61, '#6b7766');
  circle(0.34, 0.95, '#153032');
  circle(0.15, 1, '#d2f7df');
  const [a, b] = project(0.26, -1.64, -0.25);
  const glow = ctx.createRadialGradient(a, b, 0, a, b, 10);
  glow.addColorStop(0, '#fff0d2');
  glow.addColorStop(0.2, '#e4b57c');
  glow.addColorStop(1, '#f59b4300');
  ctx.globalAlpha = 0.62 + 0.36 * Math.sin(time * 3);
  ctx.fillStyle = glow;
  ctx.fillRect(a - 10, b - 10, 20, 20);
  ctx.restore();
}
