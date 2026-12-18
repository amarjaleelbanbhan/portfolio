import { chapters, countLabel } from '@/lib/journey';

export function Chapter({ number }) {
  return (
    <p className="eyeline chapter-ident">
      <span>
        {countLabel(number)} / {countLabel(chapters.length)}
      </span>
      {chapters[number - 1].label}
    </p>
  );
}

export function Landscape({ name, priority = false }) {
  return (
    <div className={'landscape scene-' + name}>
      <picture>
        <source media="(max-width: 720px)" srcSet={'/scenes/' + name + '-small.webp'} />
        {/* An art-directed background uses the two precompressed source sizes. */}
        <img
          src={'/scenes/' + name + '.webp'}
          fetchPriority={priority ? 'high' : 'auto'}
          alt=""
          decoding="async"
        />
      </picture>
      {name === 'antenna' && (
        <svg className="sky-signal" viewBox="0 0 960 432" aria-hidden="true">
          <g fill="none" stroke="#f3bd7d" strokeWidth="1.1">
            {[0, 1, 2].map((i) => (
              <path key={i} d="M642 130 Q652 88 703 98" style={{ animationDelay: -i * 1.45 + 's' }} />
            ))}
          </g>
          <circle cx="686" cy="129" r="2.2" fill="#ffdf98" />
        </svg>
      )}
      {name === 'return' && (
        <svg className="sky-signal" viewBox="0 0 960 409" aria-hidden="true">
          <path
            d="M598 379C663 352 574 351 654 326S539 294 645 279S562 267 647 257L612 253"
            stroke="#ffe09f"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="649" cy="192" r="12" fill="#ffcc70" />
        </svg>
      )}
    </div>
  );
}
