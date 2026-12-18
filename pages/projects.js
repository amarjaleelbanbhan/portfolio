import dynamic from 'next/dynamic';
import Link from 'next/link';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useEffect } from 'react';
import ProjectIndex from '@/components/work/ProjectIndex';
import { motion } from 'framer-motion';
import {
  getArchivedProjects,
  getContributionsForDisplay,
  getCurrentFypProjects,
  getFlagshipProjects,
  getSecondaryProjects,
} from '@/lib/content';
import ErrorBoundary from '@/components/ErrorBoundary';

const SecretProject = dynamic(() => import('@/components/SecretProject'), {
  ssr: false,
  loading: () => (
    <div className="glass-panel p-6 h-64 flex items-center justify-center">
      <p className="text-slate-400 font-code text-sm">Decrypting classified data...</p>
    </div>
  ),
});

// Grouping and ordering come from the content layer; this page only decides
// how each group is introduced.
const GROUPS = [
  {
    key: 'flagship',
    heading: 'Primary Engineering Work',

    projects: getFlagshipProjects(),
  },
  {
    key: 'secondary',
    heading: 'Secondary Work',

    projects: getSecondaryProjects(),
  },
  {
    key: 'current-fyp',
    heading: 'Final Year Project',

    projects: getCurrentFypProjects(),
  },
  {
    key: 'archive',
    heading: 'Archive',

    projects: getArchivedProjects(),
  },
];

const contributions = getContributionsForDisplay();

export default function Projects() {
  useEffect(() => {
    function reveal() {
      const item = document.getElementById(location.hash.slice(1));
      if (item?.tagName === 'DETAILS') item.open = true;
    }
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);
  return (
    <>
      {/*
        Legacy route. /work is the canonical engineering-work destination as of
        Phase 6, but this page stays fully functional because existing links use
        its hash anchors (/projects#rodift and friends), and a redirect would
        stake those links on fragment preservation surviving a 3xx.

        `path` points the canonical at /work, which consolidates ranking signals
        onto the new page. It is still exactly one canonical tag — Seo emits a
        single link element — so there is no conflicting canonical here.
      */}
      <Seo
        title="Projects — Amar Jaleel"
        description="Amar Jaleel's engineering projects. The current and canonical listing lives at amarjaleel.me/work."
        path="/work"
      />
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 section-container space-y-10">
          <div>
            <h1 className="big-title">Project archive</h1>
            <div className="bookmarks">
              <Link href="/work">Try the learning labs</Link>
              <Link href="/work#all-projects">Search projects</Link>
            </div>
          </div>
          {GROUPS.map(({ key, heading, projects }) => (
            <ProjectIndex key={key} id={key} projects={projects} heading={heading} />
          ))}
          {/* Easter egg */}
          <motion.div
            initial={false}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.4 }}
            className="md:max-w-xl"
          >
            <ErrorBoundary label="SecretProject">
              <SecretProject />
            </ErrorBoundary>
          </motion.div>

          {/* Upstream contributions — the dedicated page lands in a later phase. */}
          <motion.section
            id="open-source"
            initial={false}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="pt-8 border-t border-white/5 scroll-mt-24"
          >
            <h2 className="text-xl font-semibold text-slate-100">Open Source Contributions</h2>
            <p className="text-sm text-slate-500 mt-1 mb-5">
              The fixes I’ve worked on with other maintainers.
            </p>

            <ul className="space-y-2">
              {contributions.map((pr) => (
                <li key={pr.id}>
                  <a
                    href={pr.url}
                    target="_blank"
                    rel="noreferrer"
                    className="surface-card flex flex-wrap items-center gap-x-3 gap-y-1 p-3.5 group"
                  >
                    <span
                      className="text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded font-code shrink-0"
                      style={
                        pr.status === 'merged'
                          ? { color: '#c69ef7', background: '#c69ef714', border: '1px solid #c69ef733' }
                          : { color: '#22c55e', background: '#22c55e14', border: '1px solid #22c55e33' }
                      }
                    >
                      {pr.status === 'merged' ? 'Merged' : 'Open'}
                    </span>
                    <span className="font-code text-xs text-neon-cyan shrink-0">
                      {pr.repository}#{pr.prNumber}
                    </span>
                    <span className="text-sm text-slate-300 group-hover:text-white transition-colors min-w-0">
                      {pr.title}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </motion.section>
        </main>
        <Footer />
      </div>
    </>
  );
}
