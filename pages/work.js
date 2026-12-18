import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { Chapter } from '@/components/journey/Chapter';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LearningLab from '@/components/work/LearningLab';
import ProjectIndex from '@/components/work/ProjectIndex';
import ProjectFilters from '@/components/work/ProjectFilters';
import {
  DOMAINS,
  getAllProjects,
  getArchivedProjects,
  getContributionsForDisplay,
  getCurrentFypProjects,
  getDomainColor,
  getFlagshipProjects,
  getSecondaryProjects,
  getSkillBySlug,
} from '@/lib/content';

const flagship = getFlagshipProjects();
const learningLabSlugs = new Set(['compiler-construction-lab', 'vertex-margins', 'neurallab']);
const secondary = getSecondaryProjects();
const learningLabs = secondary.filter((project) => learningLabSlugs.has(project.slug));
const additionalProjects = secondary.filter((project) => !learningLabSlugs.has(project.slug));
const currentFyp = getCurrentFypProjects();
const archived = getArchivedProjects();
const allProjects = getAllProjects();
const contributions = getContributionsForDisplay();
const mergedCount = contributions.filter((c) => c.status === 'merged').length;
const openCount = contributions.filter((c) => c.status === 'open').length;

const DOMAIN_LABELS = {
  product: 'Product',
  ai: 'Applied AI',
  security: 'Security',
  systems: 'Systems',
  research: 'Research',
  'open-source': 'Open Source',
};

/**
 * Filter options, derived from the domains projects actually carry.
 *
 * A domain nobody has worked in would otherwise render as a button that always
 * returns nothing.
 */
const filterDomains = [
  { key: 'all', label: 'All', color: '#14b8a6', count: allProjects.length },
  ...DOMAINS.map((domain) => ({
    key: domain,
    label: DOMAIN_LABELS[domain] ?? domain,
    color: getDomainColor(domain),
    count: allProjects.filter((p) => p.domains?.includes(domain)).length,
  })).filter((d) => d.count > 0),
];

/** Technology labels for a project, resolved through the skill registry. */
function technologiesFor(project) {
  return (project.technologies ?? [])
    .map((slug) => ({ slug, skill: getSkillBySlug(slug) }))
    .filter((entry) => Boolean(entry.skill))

    .map((entry) => ({ key: entry.slug, label: entry.skill.shortName ?? entry.skill.name }));
}

/** Text a search query is matched against. Technologies resolve to real names. */
function searchCorpus(project) {
  return [
    project.title,
    project.slug,
    project.source?.repositoryUrl?.split('/').at(-1),
    project.links.toolkit?.split('/').at(-1),
    project.links.demo?.split('//')[1]?.split('.')[0],
    project.shortTitle,
    project.summary,
    project.note,
    ...(project.tags ?? []),
    ...technologiesFor(project).map((t) => t.label),
    ...(project.domains ?? []).map((d) => DOMAIN_LABELS[d] ?? d),
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
    .replace(/[-_]+/g, ' ');
}

function matches(project, domain, query) {
  if (domain !== 'all' && !project.domains?.includes(domain)) return false;
  if (!query.trim()) return true;
  return searchCorpus(project).includes(query.trim().toLowerCase().replace(/[-_]+/g, ' '));
}

/** Slugs that live inside the collapsed archive panel. */
const archivedSlugs = new Set(archived.map((p) => p.slug));

export default function Work() {
  const [domain, setDomain] = useState('all');
  const [query, setQuery] = useState('');
  const [showArchive, setShowArchive] = useState(false);

  useEffect(() => {
    const reveal = () => {
      const slug = location.hash.slice(1);
      if (!allProjects.some((item) => item.slug === slug)) return;
      setQuery('');
      setDomain('all');
      if (archivedSlugs.has(slug)) setShowArchive(true);
      requestAnimationFrame(() => {
        const project = document.getElementById(slug);
        if (project) {
          project.open = true;
          project.querySelector('summary')?.focus({ preventScroll: true });
          project.scrollIntoView({ block: 'start', behavior: 'instant' });
        }
      });
    };
    reveal();
    window.addEventListener('hashchange', reveal);
    return () => window.removeEventListener('hashchange', reveal);
  }, []);

  const filtered = useMemo(() => {
    const keep = (list) => list.filter((p) => matches(p, domain, query));
    return {
      flagship: keep(flagship),
      learningLabs: keep(learningLabs),
      secondary: keep(additionalProjects),
      currentFyp: keep(currentFyp),
      archived: keep(archived),
    };
  }, [domain, query]);

  const resultCount =
    filtered.learningLabs.length +
    filtered.flagship.length +
    filtered.secondary.length +
    filtered.currentFyp.length +
    filtered.archived.length;

  const isFiltering = domain !== 'all' || query.trim().length > 0;

  return (
    <div>
      <Seo
        title="Work | Amar Jaleel"
        description="Explore software projects by Amar Jaleel. Try graph colouring and parsing, then browse case studies, public repositories and working demos."
        path="/work"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="section-container work-room">
        <div className="index-heading">
          <div>
            <Chapter number={2} />
            <h1 className="big-title">Selected work</h1>
          </div>
          <a className="night-button" href="#all-projects">
            Browse all {allProjects.length} projects
          </a>
        </div>
        <LearningLab />
        <section id="all-projects" className="all-work" aria-labelledby="work-index-title">
          <h2 id="work-index-title" className="section-heading">
            Project index
          </h2>
          <ProjectFilters
            domains={filterDomains}
            active={domain}
            onChange={setDomain}
            query={query}
            onQueryChange={setQuery}
            resultCount={resultCount}
            totalCount={allProjects.length}
          />
          {isFiltering && (
            <div className="clear-work">
              {!resultCount && <p>No matching projects. Try a different name or technology.</p>}
              <button
                type="button"
                className="night-button"
                onClick={() => {
                  setDomain('all');
                  setQuery('');
                }}
              >
                Clear filters
              </button>
            </div>
          )}
          <ProjectIndex id="featured-heading" heading="Featured projects" projects={filtered.flagship} />
          <ProjectIndex id="learning-labs-heading" heading="Learning labs" projects={filtered.learningLabs} />
          <ProjectIndex id="fyp-heading" heading="Final year project" projects={filtered.currentFyp} />
          <ProjectIndex
            id="secondary-heading"
            heading="Tools, systems and experiments"
            projects={filtered.secondary}
          />
          {filtered.archived.length > 0 && (
            <>
              {!isFiltering && (
                <button
                  type="button"
                  className="night-button"
                  aria-expanded={showArchive}
                  aria-controls="work-archive"
                  onClick={() => setShowArchive(!showArchive)}
                >
                  {showArchive ? 'Hide' : 'Show'} {filtered.archived.length} earlier projects
                </button>
              )}
              <div id="work-archive" hidden={!showArchive && !isFiltering}>
                <ProjectIndex id="archive-heading" heading="Earlier work" projects={filtered.archived} />
              </div>
            </>
          )}
        </section>
        <div className="bookmarks" id="open-source">
          <Link href="/open-source">
            Upstream work ({mergedCount} merged, {openCount} open)
          </Link>
          <Link href="/#engineering-story">Follow the project workflows</Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
