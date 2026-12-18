import Link from 'next/link';
import { statusLabel } from '@/components/ui/StatusBadge';
import { hasCaseStudy } from '@/lib/content';

const linkNames = {
  repository: 'Code',
  toolkit: 'Anti-Slop Toolkit',
  review: 'My code review',
  demo: 'Live demo',
  package: 'Package',
  documentation: 'Documentation',
  report: 'Report',
  release: 'Release',
  privacyPolicy: 'Privacy policy',
};

export function ProjectLinks({ project, insideStudy = false }) {
  return (
    <div className="bookmarks">
      {!insideStudy && hasCaseStudy(project.slug) && (
        <Link
          prefetch={false}
          href={'/work/' + project.slug}
          aria-label={'Read case study — ' + project.title}
        >
          Read case study
        </Link>
      )}
      {Object.entries(project.links || {})
        .filter(([, href]) => href)
        .map(([name, href]) => (
          <a key={name} href={href} target="_blank" rel="noopener noreferrer">
            {linkNames[name] || name}
          </a>
        ))}
      {project.source?.visibility !== 'public' && (
        <span>{project.source?.label || 'Private repository'}</span>
      )}
    </div>
  );
}

export default function ProjectIndex({ projects, heading, id }) {
  if (!projects.length) return null;
  return (
    <section className="project-index" aria-labelledby={id}>
      <h3 id={id}>
        {heading} <span>{projects.length}</span>
      </h3>
      {projects.map((p) => (
        <details key={p.slug} id={p.slug} className="project-line">
          <summary>
            <span>{p.title}</span>
            <span>{p.tags?.slice(0, 3).join(' · ')}</span>
            <span>{statusLabel(p.status)}</span>
            <i aria-hidden="true" />
          </summary>
          <div className="project-body">
            <p>{p.summary}</p>
            {p.role && <p className="project-role">{p.role}</p>}
            {p.note && <p className="project-note">{p.note}</p>}
            <ProjectLinks project={p} />
          </div>
        </details>
      ))}
    </section>
  );
}
