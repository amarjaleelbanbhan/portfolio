import Link from 'next/link';
import { getStoryStages } from '@/lib/content';
import { statusLabel } from '@/components/ui/StatusBadge';
import StageDiagram from '@/components/story/StageDiagram';
import { ProjectLinks } from '@/components/work/ProjectIndex';
import { ProofStrip } from './sections';

const stages = getStoryStages();

export default function ProjectHero({ project, technologies = [], reduced = false }) {
  const stage = stages.find((s) => s.project?.slug === project.slug);
  const study = project.caseStudy || {};
  const locations = [
    ['problem', 'Problem', project.problem],
    ['built', 'Solution', study.built || project.solution],
    ['architecture-heading', 'Architecture', study.architecture],
    ['contribution', 'My role', project.role],
    ['ladder', 'Verification levels', study.ladder],
    ['protocol', 'Protocol', study.network],
    ['experiment', 'Experiment', study.experiment],
    ['correction', 'Correction', study.correction],
    ['decisions', 'Decisions', study.decisions?.length],
    ['results', 'Results', study.results?.length],
    ['limitations', 'Limits', project.limitations?.length || study.disclosure],
  ];
  return (
    <header className="case-intro" data-domain={project.domains?.[0]}>
      <nav aria-label="Breadcrumb">
        <Link href={'/work#' + project.slug}>← Project index</Link>
      </nav>
      <div className={stage ? 'case-cover' : 'case-sheet'}>
        <div>
          <p className="eyeline">Case study / {statusLabel(project.status)}</p>
          <h1 className="big-title">{project.title}</h1>
          <p className="intro">{project.summary}</p>
          <p className="case-tools">{technologies.map((t) => t.label).join(' · ')}</p>
          <ProjectLinks project={project} insideStudy />
        </div>
        {stage && <StageDiagram stage={stage} reduced={reduced} />}
      </div>
      <ProofStrip proof={project.proof} />
      <nav className="bookmarks" aria-label="Case study sections">
        {locations
          .filter(([, , present]) => present)
          .map(([id, label]) => (
            <a href={'#' + id} key={id}>
              {label}
            </a>
          ))}
      </nav>
    </header>
  );
}
