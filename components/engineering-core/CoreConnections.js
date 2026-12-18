import { angleToUnit } from './coreLayout';

// A shared foreground keeps the end of each transmission registered with
// its button. The camera can move independently underneath this layer.
export default function CoreConnections({ domains, active }) {
  return (
    <svg className="orbital-routes" viewBox="0 0 100 100" aria-hidden="true" fill="none">
      <circle
        cx="50"
        cy="50"
        r="36"
        stroke="#89ab91"
        strokeOpacity=".43"
        strokeDasharray=".2 1.15"
        strokeWidth=".34"
      />
      <circle cx="50" cy="50" r="40" stroke="#89ab91" strokeOpacity=".22" strokeWidth=".16" />
      {domains.map((d) => {
        const { x, y } = angleToUnit(d.angle);
        const path =
          'M' +
          (50 + x * 16) +
          ' ' +
          (50 - y * 16) +
          ' Q' +
          (50 + 27 * x + 6 * y) +
          ' ' +
          (50 - 27 * y + 6 * x) +
          ' ' +
          (50 + x * 36) +
          ' ' +
          (50 - y * 36);
        return (
          <g key={d.domain}>
            <path d={path} strokeWidth=".24" stroke="#a9dbae" opacity={active === d.domain ? 0.84 : 0.28} />
            {active === d.domain && (
              <path
                className="transmission"
                d={path}
                pathLength="100"
                strokeDasharray="13 87"
                strokeLinecap="round"
                stroke="#ecffd0"
                strokeWidth=".64"
              />
            )}
          </g>
        );
      })}
    </svg>
  );
}
