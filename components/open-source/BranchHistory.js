import { useState } from 'react';

const month = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' });
const day = new Intl.DateTimeFormat('en', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

// The horizontal axis is calendar time. Parallel arcs represent overlapping
// reviews. An open circle has no implied end date.
export default function BranchHistory({ records }) {
  const [index, setIndex] = useState(0);
  const record = records[index];
  const dates = records.flatMap((r) => [r.openedAt, r.mergedAt].filter(Boolean).map((d) => Date.parse(d)));
  const first = Math.min(...dates);
  const last = Math.max(...dates);
  // Labels are centred on equal intervals, including months with no PRs.
  const date = new Date(first);
  const endDate = new Date(last);
  const months =
    1 + endDate.getUTCMonth() - date.getUTCMonth() + 12 * (endDate.getUTCFullYear() - date.getUTCFullYear());
  const stride = Math.ceil(months / 6);
  const labels = Array.from({ length: Math.ceil(months / stride) }, (_, i) =>
    month.format(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + stride * i, 1)),
  );
  const x = (d) => {
    const t = new Date(d);
    const year = t.getUTCFullYear();
    const m = t.getUTCMonth();
    const dayFraction =
      (t.getTime() - Date.UTC(year, m, 1)) / (Date.UTC(year, m + 1, 1) - Date.UTC(year, m, 1));
    return 5 + (90 * ((year - date.getUTCFullYear()) * 12 + m - date.getUTCMonth() + dayFraction)) / months;
  };
  return (
    <div className="branch-history">
      <div className="branches" role="group" aria-label="Select a pull request">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {[10, 30, 50, 70, 90].map((y) => (
            <path key={y} d={'M0 ' + y + 'H100'} className="datum" />
          ))}
          {records.map((r, i) => {
            const y = 8 + ((records.length - i - 1) * 84) / Math.max(records.length - 1, 1);
            const left = x(r.openedAt);
            const right = r.mergedAt ? x(r.mergedAt) : left;
            return (
              <g key={r.id} className={i === index ? 'inspected' : ''}>
                <path
                  d={
                    'M0 ' +
                    y +
                    ' H' +
                    (left - 3) +
                    ' q2 0 3 -3 L' +
                    left +
                    ' ' +
                    (y - 3) +
                    ' H' +
                    right +
                    (r.mergedAt ? ' q1 3 3 3 H100' : '')
                  }
                />
              </g>
            );
          })}
        </svg>
        {records.map((r, i) => (
          <button
            key={r.id}
            type="button"
            title={r.repository + ' #' + r.prNumber}
            aria-label={'Inspect ' + r.repository + ' #' + r.prNumber}
            style={{
              left: x(r.mergedAt || r.openedAt) + '%',
              top: 5 + ((records.length - i - 1) * 84) / Math.max(records.length - 1, 1) + '%',
            }}
            aria-pressed={i === index}
            data-state={r.status}
            onClick={() => setIndex(i)}
          />
        ))}
      </div>
      <div className="date-row" aria-hidden="true">
        {labels.map((l, i) => (
          <span key={i} style={{ left: 5 + (90 * (i * stride + 0.5)) / months + '%' }}>
            {l}
          </span>
        ))}
      </div>
      <div className="review-controls">
        <button
          type="button"
          aria-label="Previous pull request"
          onClick={() => setIndex((index + records.length - 1) % records.length)}
        >
          ←
        </button>
        <input
          type="range"
          min="0"
          max={records.length - 1}
          value={index}
          aria-label="Browse pull requests"
          aria-valuetext={record.repository + ' #' + record.prNumber}
          onChange={(e) => setIndex(Number(e.target.value))}
        />
        <button
          type="button"
          aria-label="Next pull request"
          onClick={() => setIndex((index + 1) % records.length)}
        >
          →
        </button>
      </div>
      <div className="pr-note" aria-live="polite">
        <a href={record.url} target="_blank" rel="noopener noreferrer">
          {record.repository} #{record.prNumber}
        </a>
        <p key={record.id}>{record.title}</p>
        <span>
          {record.mergedAt
            ? 'Merged ' + day.format(Date.parse(record.mergedAt))
            : 'Opened ' + day.format(Date.parse(record.openedAt)) + ' · Open at last check'}
        </span>
      </div>
    </div>
  );
}
