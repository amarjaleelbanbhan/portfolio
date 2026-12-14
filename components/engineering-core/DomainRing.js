/**
 * The semantic domain navigation.
 *
 * This is the real content layer, not a caption for the canvas. Every domain is
 * a genuine link with its label, evidence count and destination in the DOM, so
 * the five domains can be explored entirely by keyboard or screen reader without
 * touching WebGL. The 3D scene is a visualisation of this list, and renders on
 * top of it — never instead of it.
 *
 * Two layouts, one component and one set of markup:
 *   - `ring`  positions the links around the core on wide screens
 *   - `list`  stacks them on narrow screens and in the fallback
 *
 * Hover, focus and tap all feed the same interaction state, so information is
 * never behind hover alone.
 *
 * The list layout shows every description inline rather than behind a tap.
 * Touch has no hover, and a tap on these chips navigates — so gating the
 * descriptions behind interaction would have left them unreachable on a phone.
 * Wide screens keep the reveal, where hover and focus both work.
 */
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ringPercent } from './coreLayout';
import { duration, ease, stagger } from '@/lib/motion';

function DomainLink({ domain, index, isActive, onHover, onFocus, onSelect, layout }) {
  const positioned = layout === 'ring';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{
        duration: duration.slow,
        delay: 0.5 + index * stagger.normal,
        ease: ease.outExpo,
      }}
      className={positioned ? 'absolute w-max' : 'w-full'}
      style={positioned ? { ...ringPercent(domain.angle, 40), translate: '-50% -50%' } : undefined}
    >
      <Link
        href={domain.href}
        data-domain={domain.domain}
        data-active={isActive || undefined}
        aria-describedby={`domain-desc-${domain.domain}`}
        onMouseEnter={() => onHover(domain.domain)}
        onMouseLeave={() => onHover(null)}
        onFocus={() => onFocus(domain.domain)}
        onBlur={() => onFocus(null)}
        onClick={() => onSelect(domain.domain)}
        className="core-domain-link"
      >
        <span className="core-domain-index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="min-w-0">
          <span className="core-domain-label">{domain.label}</span>
          <span className="core-domain-stat">{domain.stat.value} {domain.stat.label}</span>
        </span>
        <span className="core-domain-arrow" aria-hidden="true">↗</span>
      </Link>
    </motion.div>
  );
}

export default function DomainRing({
  domains,
  active,
  layout = 'ring',
  onHover,
  onFocus,
  onSelect,
}) {
  const wrapper =
    layout === 'ring'
      ? 'pointer-events-none absolute inset-0'
      : 'grid gap-3 sm:grid-cols-2';

  return (
    <ul className={`${wrapper} list-none m-0 p-0`}>
      {domains.map((domain, index) => (
        <li
          key={domain.domain}
          className={
            layout === 'ring'
              ? 'pointer-events-auto'
              : 'border-t border-white/10 px-2 py-2 flex flex-col items-start gap-2'
          }
        >
          <DomainLink
            domain={domain}
            index={index}
            layout={layout}
            isActive={active === domain.domain}
            onHover={onHover}
            onFocus={onFocus}
            onSelect={onSelect}
          />

          {layout === 'list' ? (
            <>
              <p
                id={`domain-desc-${domain.domain}`}
                className="text-xs text-slate-400 leading-relaxed"
              >
                {domain.description}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {domain.technologies.map((tech) => (
                  <span
                    key={tech.key}
                    className="font-code text-[10px] px-1.5 py-0.5 rounded"
                    style={{
                      color: tech.color,
                      background: `${tech.color}14`,
                      border: `1px solid ${tech.color}2e`,
                    }}
                  >
                    {tech.label}
                  </span>
                ))}
              </div>
            </>
          ) : (
            /* Always in the DOM: the description a sighted user gets on hover is
               the same one a screen reader announces via aria-describedby. */
            <span id={`domain-desc-${domain.domain}`} className="sr-only">
              {domain.description}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
