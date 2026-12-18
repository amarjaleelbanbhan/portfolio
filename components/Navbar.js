import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useRef, useState, useContext } from 'react';
import { chapters, chapterFor, countLabel } from '@/lib/journey';
import { MotionSettings, usePrefersReducedMotion } from '@/lib/useMediaQuery';
import { getProfile } from '@/lib/content';
import Mark from '@/components/journey/Mark';

const profile = getProfile();

function MotionButton() {
  const { toggle } = useContext(MotionSettings);
  const still = usePrefersReducedMotion();
  const label = still ? 'Play motion' : 'Pause motion';
  return (
    <button type="button" className="sky-motion" aria-label={label} title={label} onClick={toggle}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="1.4" />
        {still ? (
          <path d="M10 7.8 16.5 12 10 16.2Z" fill="currentColor" />
        ) : (
          <path d="M10 8.4v7.2m4-7.2v7.2" stroke="currentColor" strokeWidth="1.8" />
        )}
      </svg>
    </button>
  );
}

export default function Navbar() {
  const { pathname } = useRouter();
  const active = chapterFor(pathname);
  const bar = useRef(null);
  const menu = useRef(null);
  const trigger = useRef(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = bar.current;
    const scroll = () => el.classList.toggle('with-back', window.scrollY > 15);
    scroll();
    window.addEventListener('scroll', scroll, { passive: true });
    return () => window.removeEventListener('scroll', scroll);
  }, []);

  useEffect(() => {
    const dialog = menu.current;
    const wide = window.matchMedia('(min-width: 1100px)');
    const close = () => dialog.close();
    if (!open) return;
    dialog.showModal();
    const previous = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    wide.addEventListener('change', close);
    return () => {
      document.documentElement.style.overflow = previous;
      wide.removeEventListener('change', close);
    };
  }, [open]);

  const routes = (mobile) =>
    chapters.map(({ href, label }, i) => (
      <Link
        key={href}
        href={href}
        prefetch={false}
        aria-current={active === i ? 'page' : undefined}
        onClick={mobile ? () => menu.current.close() : undefined}
      >
        {mobile && <span aria-hidden="true">{countLabel(i + 1)}</span>}
        {label}
      </Link>
    ));

  return (
    <header className="sky-header" ref={bar}>
      <div className="sky-bar">
        <Link className="wordmark" href="/" aria-label="Amar.dev — Amar Jaleel home">
          <Mark />
          Amar<span>.dev</span>
        </Link>
        <nav aria-label="Main navigation" className="sky-nav">
          {routes(false)}
        </nav>
        <div className="sky-controls">
          <MotionButton />
          <Link href={profile.resumeUrl} prefetch={false} className="resume-link">
            <svg
              aria-hidden="true"
              viewBox="0 0 24 24"
              width="17"
              height="17"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.65"
              strokeLinejoin="round"
            >
              <path d="M5 2.5h9l5 5v14H5zM14 2.5V8h5M8.5 12h7m-7 4h5" />
            </svg>
            Résumé
          </Link>
          <button
            type="button"
            className="sky-trigger"
            aria-controls="sky-index"
            ref={trigger}
            aria-expanded={open}
            aria-label="Open chapter menu"
            onClick={() => setOpen(true)}
          >
            <i />
            <i />
          </button>
        </div>
      </div>
      <dialog
        className="sky-index"
        id="sky-index"
        aria-labelledby="index-label"
        ref={menu}
        onClose={() => {
          setOpen(false);
          trigger.current?.focus();
        }}
      >
        <div className="sky-index-top">
          <span id="index-label" className="eyeline">
            Chapters
          </span>
          <button type="button" aria-label="Close chapter menu" onClick={() => menu.current.close()}>
            ×
          </button>
        </div>
        <nav aria-label="Chapter menu">{routes(true)}</nav>
        <div className="sky-index-end">
          <a href={profile.social.github}>GitHub</a>
          <a href={profile.social.linkedin}>LinkedIn</a>
          <Link href="/certifications" onClick={() => menu.current.close()}>
            Credentials
          </Link>
        </div>
      </dialog>
    </header>
  );
}
