import { useRef } from 'react';
import { useMediaQuery } from '@/lib/useMediaQuery';

// Each spoke is a real relationship in the project registry. The labels stay
// still while the graticule beneath them turns, including during touch scroll.
export default function SkillGalaxy({
  graph,
  selected,
  onSelect,
  activeCategory,
  onSelectCategory,
  reduced,
}) {
  const sphere = useRef(null);
  const compact = useMediaQuery('(max-width: 555px)');
  const node = graph.nodes.find((n) => n.slug === selected);
  const related = graph.edges
    .filter((e) => e.from === selected || e.to === selected)
    .sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id));
  const links = related.slice(0, compact ? 6 : 8).map((edge, i, visible) => {
    const slug = edge.from === selected ? edge.to : edge.from;
    const angle = (i * Math.PI * 2) / visible.length;
    const other = graph.nodes.find((n) => n.slug === slug);
    return {
      slug,
      label: other.label,
      weight: edge.weight,
      x: 50 + Math.sin(angle) * (compact ? 34 : 37),
      y: 50 - Math.cos(angle) * 40,
    };
  });
  const groups = graph.categories.filter((g) => activeCategory === 'all' || activeCategory === g.category);
  function steer(e) {
    if (reduced || e.pointerType === 'touch') return;
    const b = e.currentTarget.getBoundingClientRect();
    sphere.current.style.transform =
      'rotateY(' +
      ((e.clientX - b.x) / b.width - 0.5) * 40 +
      'deg) rotateX(' +
      (0.5 - (e.clientY - b.y) / b.height) * 30 +
      'deg)';
  }
  return (
    <div className="star-atlas">
      {node && (
        <>
          <div
            className="connections"
            onPointerMove={steer}
            onPointerLeave={() => {
              sphere.current.style.transform = '';
            }}
          >
            <div className="graticule" ref={sphere} aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => (
                <i key={i} style={{ '--orbit': i * 20 + 'deg' }} />
              ))}
            </div>
            <svg key={selected} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              {links.map(({ slug, x, y, weight }) => {
                const d =
                  'M 50 50 Q ' +
                  (25 + x / 2 + (50 - y) * 0.19) +
                  ' ' +
                  (25 + y / 2 + (x - 50) * 0.19) +
                  ' ' +
                  x +
                  ' ' +
                  y;
                return (
                  <g key={slug}>
                    <path
                      d={d}
                      strokeWidth={Math.min(2.4, 0.7 + weight * 0.34)}

                      vectorEffect="non-scaling-stroke"
                    />
                    <circle cx={x} cy={y} r=".8" />
                  </g>
                );
              })}
            </svg>
            <span className="skill-centre">{node.label}</span>
            {links.map(({ x, y, slug, label, weight }) => (
              <button
                type="button"
                key={slug}
                style={{ left: x + '%', top: y + '%' }}
                className="related-star"
                onClick={() => onSelect(slug)}
                aria-label={'See ' + label + ', ' + weight + ' shared ' + (weight === 1 ? 'item' : 'items')}
              >
                {label}
                <small> ×{weight}</small>
              </button>
            ))}
          </div>
          <p className="map-key">
            {related.length > 0
              ? 'Showing ' +
                links.length +
                ' of ' +
                related.length +
                ' connections. Each number counts projects, studies or contributions these tools share.'
              : 'No other tools are linked to the same work.'}
          </p>
        </>
      )}
      <label className="atlas-filter">
        Technology index
        <select
          value={activeCategory}
          onChange={(e) => onSelectCategory(e.target.value)}
          aria-label="Filter technologies"
        >
          <option value="all">All groups</option>
          {graph.categories.map((g) => (
            <option key={g.category}>{g.category}</option>
          ))}
        </select>
      </label>
      {groups.map((group) => (
        <div className="tools-row" key={group.category}>
          <h3>{group.category}</h3>
          <div>
            {group.skills.map((tool) => (
              <button
                type="button"
                key={tool.slug}
                id={'skill-node-' + tool.slug}
                aria-pressed={tool.slug === selected}
                onClick={() => onSelect(selected === tool.slug ? null : tool.slug)}
              >
                {tool.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
