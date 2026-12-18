import '@/styles/globals.css';
import '@/styles/motion.css';
import '@/styles/journey.css';
import '@/styles/chapters.css';
import '@/styles/activity.css';
import { useState, useEffect, useMemo } from 'react';
import Head from 'next/head';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { MotionConfig } from 'framer-motion';
import { chromeFor } from '@/lib/routeChrome';
import { chapterFor, chapters } from '@/lib/journey';
import { MotionSettings, useMediaQuery } from '@/lib/useMediaQuery';
import ParticleNetwork from '@/components/ParticleNetwork';

const PortfolioMascot = dynamic(() => import('@/components/PortfolioMascot'), { ssr: false });

export default function App({ Component, pageProps }) {
  const { pathname, events } = useRouter();
  const chrome = chromeFor(pathname);
  const themed = chrome === 'portfolio' || pathname === '/studio';
  const index = chapterFor(pathname);
  const [override, setOverride] = useState(null);
  const osStill = useMediaQuery('(prefers-reduced-motion: reduce)');
  const still = override ?? osStill;
  const settings = useMemo(
    () => ({
      override,
      toggle() {
        setOverride(!still);
      },
    }),
    [override, still],
  );

  useEffect(() => {
    const root = document.documentElement;
    function leave() {
      root.classList.add('navigating');
    }
    function arrive() {
      root.classList.remove('navigating');
    }
    function focusPage(url) {
      arrive();
      if (!url.includes('#'))
        requestAnimationFrame(() => document.querySelector('#main-content')?.focus({ preventScroll: true }));
    }
    events.on('routeChangeStart', leave);
    events.on('routeChangeComplete', focusPage);
    events.on('routeChangeError', arrive);
    return () => {
      events.off('routeChangeStart', leave);
      events.off('routeChangeComplete', focusPage);
      events.off('routeChangeError', arrive);
    };
  }, [events]);

  return (
    <MotionSettings.Provider value={settings}>
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>
        <Head>
          <meta name="viewport" content="width=device-width, initial-scale=1" />
        </Head>
        {chrome !== 'admin' && (
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
        )}
        {themed ? (
          <div
            className={'night ' + (still ? 'still' : '')}
            data-route={pathname}
            style={{ '--tone': chapters[index]?.accent || '#74ecd7' }}
          >
            {pathname !== '/studio' && <ParticleNetwork chapter={index} />}
            <Component {...pageProps} />
            {chrome === 'portfolio' && <PortfolioMascot />}
          </div>
        ) : (
          <Component {...pageProps} />
        )}
      </MotionConfig>
    </MotionSettings.Provider>
  );
}
