import { useState } from 'react';
import { useIsWide } from '@/lib/useMediaQuery';

function ReviewIndex({ repo, selected, onSelect }) {
  const { contributions, mergedCount, openCount, repository } = repo;
  return (
    <div className="repo-index">
      <p className="eyeline">
        {mergedCount} merged · {openCount} open
      </p>
      <h3>{repository}</h3>
      <ol>
        {contributions.map((record) => (
          <li key={record.id}>
            <a href={'#' + record.id} onClick={() => onSelect(repository)}>
              <span>
                #{record.prNumber} · {record.status}
              </span>
              <strong>{record.title}</strong>
              <span aria-hidden="true">↓</span>
            </a>
          </li>
        ))}
      </ol>
      {selected && (
        <button type="button" onClick={() => onSelect(null)}>
          Show all repositories
        </button>
      )}
    </div>
  );
}

export default function UpstreamGraph({ repositories, selected, onSelect, totalContributions }) {
  const [preview, setPreview] = useState(null);
  const wide = useIsWide();
  const current = repositories.find((r) => r.repository === (selected || preview)) || repositories[0];
  return (
    <div className="repo-explorer">
      <div>
        <div className="repo-key">
          <span>{totalContributions} pull requests</span>
          <span>
            <i /> Merged
          </span>
          <span>
            <i className="hollow" /> Open
          </span>
        </div>
        <ol>
          {repositories.map((repo, i) => {
            const active = repo.repository === selected;
            return (
              <li key={repo.repository}>
                <button
                  type="button"
                  className="repo-track"
                  aria-pressed={active}
                  data-preview={wide && repo === current}
                  onMouseEnter={() => setPreview(repo.repository)}
                  onFocus={() => setPreview(repo.repository)}
                  onClick={() => onSelect(active ? null : repo.repository)}
                >
                  <span>{String(i + 1).padStart(2, '0')}</span>
                  <strong>{repo.name}</strong>
                  <span className="repo-line" aria-hidden="true">
                    {repo.contributions.map((pr) => (
                      <i key={pr.id} className={pr.status === 'merged' ? '' : 'hollow'} />
                    ))}
                  </span>
                  <span>{repo.contributions.length}</span>
                  <span className="sr-only">
                    pull requests in {repo.repository}. {repo.mergedCount} merged, {repo.openCount} open.
                  </span>
                </button>
                {!wide && active && <ReviewIndex repo={repo} selected={selected} onSelect={onSelect} />}
              </li>
            );
          })}
        </ol>
      </div>
      {wide && <ReviewIndex repo={current} selected={selected} onSelect={onSelect} />}
    </div>
  );
}
