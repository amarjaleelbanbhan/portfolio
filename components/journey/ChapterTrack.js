import Link from 'next/link';
import { chapters, countLabel } from '@/lib/journey';

export default function ChapterTrack({ current = 0 }) {
  return (
    <nav aria-label="Portfolio chapters" className="chapter-track">
      {chapters.map((entry, i) => (
        <Link
          key={entry.href}
          prefetch={false}
          href={entry.href}
          aria-current={i === current ? 'page' : undefined}
          aria-label={countLabel(i + 1) + ' ' + entry.label}
          style={{ '--stop': entry.accent }}
        >
          {countLabel(i + 1)}
          <span aria-hidden="true">{entry.label}</span>
        </Link>
      ))}
    </nav>
  );
}
