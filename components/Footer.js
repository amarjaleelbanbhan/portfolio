import ChapterTrack from './journey/ChapterTrack';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { chapters, chapterFor, countLabel } from '@/lib/journey';
import { getProfile } from '@/lib/content';
import Mark from '@/components/journey/Mark';

const profile = getProfile();

export default function Footer() {
  const { pathname } = useRouter();
  const index = chapterFor(pathname);
  const next = (index + 1) % chapters.length;
  const entry = chapters[next];
  return (
    <footer className="night-end">
      {index >= 0 && (
        <Link href={entry.href} className="next-chapter" style={{ '--next': entry.accent }}>
          <span className="eyeline">
            {next === 0 ? 'Return to' : 'Next chapter'} &nbsp; {countLabel(next + 1)} /{' '}
            {countLabel(chapters.length)}
          </span>
          <span className="next-title">{entry.label}</span>
          <span className="next-note">{entry.intro}</span>
          <svg viewBox="0 0 450 260" aria-hidden="true">
            {[...Array(12)].map((_, i) => (
              <ellipse
                key={i}
                cx="226"
                cy="130"
                rx={145 + i * 6}
                ry={38 + i * 4}
                transform={'rotate(' + (-12 - i * 3) + ' 226 130)'}
              />
            ))}
            <circle cx="230" cy="130" r="48" />
          </svg>
        </Link>
      )}
      {index >= 0 && (
        <div className="wrap chapter-return">
          <ChapterTrack current={index} />
          <span>{chapters[index].label}</span>
        </div>
      )}
      <div className="sky-base">
        <div>
          <Link className="wordmark" href="/">
            <Mark />
            Amar<span>.dev</span>
          </Link>
          <p>
            © {new Date().getFullYear()} {profile.name} · {profile.location}
          </p>
        </div>
        <nav aria-label="All chapters">
          {chapters.map((c) => (
            <Link prefetch={false} key={c.href} href={c.href}>
              {c.label}
            </Link>
          ))}
        </nav>
        <div className="base-links">
          <Link href="/resume">Résumé</Link>
          <Link href="/certifications">Credentials</Link>
          <a href={profile.social.github}>GitHub</a>
          <a href={profile.social.linkedin}>LinkedIn</a>
          <a href={'mailto:' + profile.email}>Email</a>
        </div>
      </div>
    </footer>
  );
}
