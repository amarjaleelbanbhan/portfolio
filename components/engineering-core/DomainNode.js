import { ringPercent } from './coreLayout';

// The five symbols use the same linework as the corresponding workflow.
// Each sits inside the actual keyboard and touch target in both renderers.
function Instrument({ field }) {
  if (field === 'product')
    return (
      <>
        <rect x="10" y="6" width="16" height="24" rx="3" />
        <path d="M15 10h6M17 26h2M14 18l3 3 5-6" />
      </>
    );
  if (field === 'ai')
    return (
      <>
        <path d="M9 11l9 7-9 7m9-7 9-7m-9 7 9 7M18 9v18" />
        {[
          [9, 11],
          [9, 25],
          [18, 8],
          [18, 18],
          [18, 28],
          [27, 11],
          [27, 25],
        ].map(([x, y]) => (
          <circle key={x + '-' + y} cx={x} cy={y} r={y === 18 ? 3 : 2.25} fill="#101910" />
        ))}
      </>
    );
  if (field === 'security') return <path d="M18 5L28 9V16Q28 25 18 31Q8 25 8 16V9Z M13 17l4 4 6-7" />;
  if (field === 'systems')
    return (
      <g transform="rotate(-35 18 18)">
        <rect x="14" y="12" width="8" height="12" rx="1" />
        <path d="M14 18h-3m14 0h-3M9 14H4v8h7v-8zM25 14h7v8h-7zM15 8q3 4 6 0m-3 2v2M12 5q6 6 12 0M18 24v5" />
      </g>
    );
  return (
    <>
      <path d="M11 11v14M25 12v3q0 3-4 3h-5q-5 0-5 5" />
      <circle cx="11" cy="9" r="3" />
      <circle cx="11" cy="27" r="3" />
      <circle cx="25" cy="9" r="3" />
    </>
  );
}

export default function DomainNode({ item, active, onHover, onSelect }) {
  return (
    <button
      type="button"
      className="waypoint"
      aria-pressed={item.domain === active}
      aria-label={'Explore ' + item.label}
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') onHover(item.domain);
      }}
      onPointerLeave={() => onHover(null)}
      onFocus={() => onHover(item.domain)}
      onBlur={() => onHover(null)}
      onClick={() => {
        onHover(null);
        onSelect(item.domain);
      }}
      style={ringPercent(item.angle, 36)}
    >
      <svg
        viewBox="0 0 44 44"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="22" cy="22" r="20" fill="#0d1711" strokeOpacity=".54" />
        <circle className="bezel" cx="22" cy="22" r="21.5" strokeDasharray="15 17 3 18" strokeWidth="1.6" />
        <g transform="translate(4 4)" strokeWidth="1.5">
          <Instrument field={item.domain} />
        </g>
      </svg>
      <span>{item.label}</span>
    </button>
  );
}
