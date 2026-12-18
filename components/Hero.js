import Link from 'next/link';
import ChapterTrack from './journey/ChapterTrack';
import { getProfile } from '@/lib/content';
import Horizon from './journey/Horizon';

const profile = getProfile();

export default function Hero() {
  return (
    <section className="arrival" aria-labelledby="arrival-title">
      <div className="arrival-inner">
        <div className="arrival-copy">
          <p className="eyeline profession">
            <i aria-hidden="true" />
            {profile.title} <span className="specialism">/ Applied AI</span>
          </p>
          <h1 id="arrival-title">
            <span>Amar</span>{' '}
            <span>
              Jaleel<b>.</b>
            </span>
          </h1>
          <p className="lead">
            I build tools that test security fixes, study how AI uses evidence, and help phones talk offline.
          </p>
          <div className="hero-actions">
            <Link className="night-button solid" href="/work">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="m2 7 10-5 10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5" />
              </svg>
              Explore work
            </Link>
            <Link className="night-button" href="/contact">
              Get in touch
            </Link>
          </div>
        </div>
        <div className="arrival-base">
          <ChapterTrack />
          <a href="#engineering-story" className="descend">
            <svg
              viewBox="0 0 18 28"
              width="16"
              height="24"
              fill="none"
              stroke="currentColor"
              aria-hidden="true"
            >
              <rect x="1.5" y="1.5" width="15" height="25" rx="7.5" strokeWidth="1.4" />
              <path d="M9 7v4" strokeWidth="2" strokeLinecap="round" />
            </svg>
            Scroll to explore
          </a>
          <button
            type="button"
            className="guide"
            data-portfolio-mascot-anchor
            aria-label="Ask about me — portfolio assistant"
            aria-haspopup="dialog"
            onClick={() => window.dispatchEvent(new Event('portfolio-assistant:open'))}
          >
            <span className="guide-portrait">
              <span className="portfolio-mascot__sprite" style={{ backgroundPosition: '50% 50%' }} />
            </span>
            Ask about me
          </button>
        </div>
      </div>
      <Horizon />
    </section>
  );
}
