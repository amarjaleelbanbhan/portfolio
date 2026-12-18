import GitHubActivity from '@/components/open-source/GitHubActivity';
import { useMemo, useState } from 'react';
import BranchHistory from '@/components/open-source/BranchHistory';
import { Chapter } from '@/components/journey/Chapter';
import { motion } from 'framer-motion';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import FilterChipGroup from '@/components/ui/FilterChipGroup';
import ContributionCard from '@/components/open-source/ContributionCard';
import UpstreamGraph from '@/components/open-source/UpstreamGraph';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import { fadeUp } from '@/lib/motion';
import {
  getContributionAreas,
  getContributionStats,
  getContributionsForDisplay,
  getDaysToMerge,
  getUpstreamRepositories,
} from '@/lib/content';

const contributions = getContributionsForDisplay();
const repositories = getUpstreamRepositories();
const stats = getContributionStats();

const MERGED = '#9adbb0';
const PENDING = '#dbd3bc';

const statusOptions = [
  { key: 'all', label: 'All', count: stats.total, color: MERGED },
  { key: 'merged', label: 'Merged', count: stats.merged, color: MERGED },
  { key: 'open', label: 'Open', count: stats.open, color: PENDING },
].filter((option) => option.count > 0);

// Areas come from the records, so a filter can never be a button that returns
// nothing, and a new technical area appears without this file changing.
const areaOptions = [
  { key: 'all', label: 'All areas', count: stats.total, color: '#add6b3' },
  ...getContributionAreas().map((area) => ({
    key: area.key,
    label: area.key,
    count: area.count,
    color: '#add6b3',
  })),
];

/** The headline counts. Each one is a count of verified records. */
const summary = [
  { key: 'merged', value: stats.merged, label: 'merged upstream', color: MERGED },
  { key: 'open', value: stats.open, label: 'open at last check', color: PENDING },
  { key: 'repos', value: stats.repositories, label: 'upstream repositories', color: '#add6b3' },
  { key: 'files', value: stats.filesChanged, label: 'files changed', color: '#eee5cf' },
];

export default function OpenSource() {
  const reduced = usePrefersReducedMotion();
  const [status, setStatus] = useState('all');
  const [area, setArea] = useState('all');
  const [repository, setRepository] = useState(null);

  const filtered = useMemo(
    () =>
      contributions.filter((contribution) => {
        if (status !== 'all' && contribution.status !== status) return false;
        if (area !== 'all' && !contribution.areas.includes(area)) return false;
        if (repository && contribution.repository !== repository) return false;
        return true;
      }),
    [status, area, repository],
  );

  const isFiltering = status !== 'all' || area !== 'all' || Boolean(repository);
  const clear = () => {
    setStatus('all');
    setArea('all');
    setRepository(null);
  };

  return (
    <>
      <Seo
        title="Open Source — Upstream Contributions by Amar Jaleel"
        description="Upstream contributions to sktime, Docling, Pydantic AI, Promptfoo and more, with verified status, problem, change and documented validation."
        path="/open-source"
      />
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 section-container" data-domain="open-source">
          <div className="upstream-intro">
            <div>
              <Chapter number={4} />
              <h1 className="big-title">Open source</h1>
              <p className="intro">
                A tool result was showing up after the next user message in Pydantic AI. I fixed the order and
                wrote a test for it. That’s the kind of change I like to send upstream.
              </p>
              <div className="bookmarks">
                <a href="#github-activity">GitHub activity</a>
                <a href="#graph-heading">Repositories</a>
                <a href="#pull-requests">Read the changes</a>
              </div>
            </div>
            <figure>
              <BranchHistory records={contributions} />
              <figcaption>
                Each line follows a pull request from its opening date. Select a point for the change. Hollow
                points were open at the last check.
              </figcaption>
            </figure>
          </div>
          {/* ── Derived counts ── */}
          <motion.div {...fadeUp({ delay: 0.05 })} className="mb-10">
            <dl className="upstream-counts">
              {summary.map((item) => (
                <div key={item.key} className="surface-card p-4">
                  <dd className="text-2xl font-bold font-code tabular-nums m-0" style={{ color: item.color }}>
                    {item.value}
                  </dd>
                  <dt className="text-xs text-slate-400 leading-tight mt-0.5">{item.label}</dt>
                </div>
              ))}
            </dl>
            <p className="font-code text-[11px] text-slate-600 mt-2.5">
              {`// +${stats.additions} / −${stats.deletions} lines across ${stats.filesChanged} files`}
              {stats.verifiedAsOf && (
                <>
                  {' · GitHub snapshot from '}
                  <time dateTime={stats.verifiedAsOf}>{stats.verifiedAsOf}</time>
                </>
              )}
            </p>
          </motion.div>

          <GitHubActivity />

          {/* ── By repository ── */}
          <motion.section {...fadeUp({ delay: 0.08 })} aria-labelledby="graph-heading" className="mb-10">
            <h2
              id="graph-heading"
              className="section-heading"
            >
              By repository
            </h2>
            <p className="text-sm text-slate-500 leading-relaxed max-w-2xl mb-4">
              Pick a repository to filter my changes. Each dot represents one pull request.
            </p>
            <UpstreamGraph
              repositories={repositories}
              selected={repository}
              onSelect={(value) => {
                setRepository(value);
                setArea('all');
                setStatus('all');
              }}
              totalContributions={stats.total}
            />
          </motion.section>

          {/* ── Filters ── */}
          <motion.div
            {...fadeUp({ delay: 0.1 })}
            className="mb-8 space-y-3"
            id="pull-requests"
            aria-labelledby="filters-heading"
            role="group"
          >
            <h2 id="filters-heading" className="sr-only">
              Filter contributions
            </h2>
            <FilterChipGroup
              label="Filter contributions by status"
              idPrefix="oss-status"
              options={statusOptions}
              active={status}
              onChange={setStatus}
            />
            <FilterChipGroup
              label="Filter contributions by technical area"
              idPrefix="oss-area"
              options={areaOptions}
              active={area}
              onChange={setArea}
            />
            <div className="flex flex-wrap items-center gap-3">
              <p aria-live="polite" className="font-code text-xs text-slate-500 m-0">
                {filtered.length === contributions.length
                  ? `${contributions.length} contributions`
                  : `${filtered.length} of ${contributions.length} contributions`}
                {repository && ` · ${repository}`}
              </p>
              {isFiltering && (
                <button
                  type="button"
                  onClick={clear}
                  className="font-code text-xs text-slate-400 hover:text-neon-cyan transition-colors min-h-[44px]"
                >
                  Clear filters
                </button>
              )}
            </div>
          </motion.div>

          {/* ── Contributions ── */}
          <section aria-labelledby="contributions-heading">
            <h2 id="contributions-heading" className="sr-only">
              Upstream contributions
            </h2>

            {filtered.length === 0 ? (
              <div className="surface-card p-8 text-center">
                <p className="text-slate-300 font-medium mb-1">Nothing matches that combination.</p>
                <p className="text-sm text-slate-500 mb-4">
                  Clear the filters to see all {contributions.length} contributions.
                </p>
                <button
                  type="button"
                  onClick={clear}
                  className="font-code text-xs font-semibold px-4 py-2.5 min-h-[44px] rounded-lg border border-neon-cyan/40 text-neon-cyan hover:bg-neon-cyan/10 transition-colors"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-5">
                {filtered.map((contribution, index) => (
                  <ContributionCard
                    key={contribution.id}
                    contribution={contribution}
                    daysToMerge={getDaysToMerge(contribution)}
                    reduced={reduced}
                    index={index}
                  />
                ))}
              </div>
            )}
          </section>

          <p className="source-note">
            These are recorded pull requests. Each links to the review on GitHub, where status may have
            changed since the last check. Test notes reflect what I documented in each pull request.
          </p>
        </main>
        <Footer />
      </div>
    </>
  );
}
