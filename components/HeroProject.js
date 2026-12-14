import { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import styles from '@/styles/HeroProject.module.css';

const steps = [
  {
    title: 'Report',
    heading: 'Raise an issue from the field.',
    detail: 'A staff member submits a report in the mobile app.',
    ink: 'var(--swatch-blue-charcoal)',
    x: 97,
    icon: 'M-13 -20h26v40h-26z M-8 -12h16 M-8 -5h12 M-8 2h16 M-2 13h4',
  },
  {
    title: 'Review',
    heading: 'See what still needs attention.',
    detail: 'The report appears in the web dashboard, where managers can review its status.',
    ink: 'var(--swatch-slate)',
    x: 240,
    icon: 'M-20 -15h40v30h-40z M-20 -7h40 M-12 0h8 M-12 6h8 M3 0h9 M3 6h9',
  },
  {
    title: 'Follow up',
    heading: 'Track open and resolved work.',
    detail: 'The dashboard shows which reports are still open and which are resolved.',
    ink: 'var(--swatch-forest)',
    x: 383,
    icon: 'M-17 -17h34v34h-34z M-8 0l6 6L9 -6',
  },
];

function WorkflowDrawing({ selected }) {
  const route = 'M 38 228 H 442';

  return (
    <svg
      className={styles.drawing}
      viewBox="0 0 480 268"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="report-grid" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="0.85" fill="currentColor" opacity=".16" />
        </pattern>
      </defs>
      <path d="M22 13H458V244H22Z" fill="url(#report-grid)" />
      <path d="M22 30V13h17m402 0h17v17M22 227v17h17m402 0h17v-17" fill="none" stroke="currentColor" opacity=".25" />
      <path d={route} stroke="currentColor" opacity=".25" strokeDasharray="3 5" pathLength="1" />
      <motion.path
        d={route}
        stroke="var(--text-secondary)"
        strokeWidth="1.6"
        pathLength="1"
        initial={false}
        animate={{ pathLength: (steps[selected].x - 38) / 404 }}
        transition={{ duration: .32, ease: 'easeOut' }}
      />
      {steps.map((step, index) => {
        const active = selected === index;
        return (
          <g key={step.title} transform={`translate(${step.x} 0)`}>
            <path d="M0 189v39" stroke="currentColor" opacity={active ? .88 : .28} strokeDasharray={active ? undefined : '3 4'} />
            <circle cx="0" cy="228" r={active ? 6 : 4} fill={active ? 'var(--text-primary)' : step.ink} stroke="var(--text-muted)" />
            <motion.g initial={false} animate={{ y: active ? -9 : 0, opacity: active ? 1 : .7 }} transition={{ duration: .28 }}>
              <path d="M-54 166 0 143l54 23v10L0 199l-54-23z" fill="var(--swatch-black)" stroke={step.ink} />
              <path d="M-54 166 0 143l54 23L0 189Z" fill={step.ink} fillOpacity={active ? .9 : .35} stroke={step.ink} />
              <path d="M0 143v-16" stroke="currentColor" strokeOpacity=".42" />
              <rect x="-34" y="59" width="68" height="68" rx="6" fill="var(--swatch-graphite)" stroke={active ? 'var(--text-muted)' : step.ink} />
              <rect x="-28" y="65" width="56" height="56" rx="3" fill="var(--swatch-black)" fillOpacity=".65" />
              <path d={step.icon} transform="translate(0 93)" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" />
            </motion.g>
          </g>
        );
      })}
    </svg>
  );
}

export default function HeroProject() {
  const [selected, setSelected] = useState(0);
  const step = steps[selected];

  return (
    <figure className={styles.feature} aria-labelledby="hero-project-title">
      <figcaption className={styles.header}>
        <div>
          <p className={styles.kicker}>CASE STUDY / RODIFT</p>
          <h2 id="hero-project-title">From field report to follow-up</h2>
        </div>
        <Link href="/work/rodift" className={styles.caseLink}>
          Read case study <span aria-hidden="true">↗</span>
        </Link>
      </figcaption>
      <WorkflowDrawing selected={selected} />
      <div className={styles.controls} role="group" aria-label="Explore reporting workflow">
        {steps.map(({ title }, index) => (
          <button
            key={title}
            type="button"
            aria-pressed={index === selected}
            onClick={() => setSelected(index)}
          >
            <span aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
            {title}
          </button>
        ))}
      </div>
      <div className={styles.explanation} aria-live="polite" aria-atomic="true">
        <p>{step.heading} <span>{step.detail}</span></p>
      </div>
    </figure>
  );
}
