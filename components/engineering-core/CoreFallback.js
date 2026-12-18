// The interactive controls and transmission paths stay mounted if WebGL
// is unavailable. Only the sphere and its five bands need an SVG equivalent.
export default function CoreFallback({ domains, active }) {
  return (
    <div className="w-full h-full flex items-center justify-center">
      <svg viewBox="0 0 240 240" className="w-full h-full" aria-hidden="true">
        <g transform="translate(120 120) rotate(-21)">
          <circle r="34" fill="#092c30" stroke="#7ae6d8" strokeWidth=".5" />
          {Array.from({ length: 9 }, (_, n) => (
            <ellipse
              key={n}
              rx={n * 3.7}
              ry="34"
              fill="none"
              stroke="#b0e0c8"
              strokeWidth=".24"
              opacity=".6"
            />
          ))}
          {[-24, -16, -8, 0, 8, 16, 24].map((y) => (
            <ellipse
              key={y}
              cy={y}
              rx={Math.sqrt(34 * 34 - y * y)}
              ry="4"
              fill="none"
              stroke="#b0e0c8"
              strokeWidth=".28"
              opacity=".6"
            />
          ))}
          {domains.map(({ domain }, i) => (
            <ellipse
              key={domain}
              rx={46 + i * 4}
              ry={10 + i * 0.9}
              fill="none"
              stroke={active === domain ? '#d7f7ab' : '#acd2ba'}
              strokeOpacity={domain === active ? 1 : 0.45}
              strokeWidth={domain === active ? 1.4 : 0.6}
              strokeDasharray="1 1"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}
