/**
 * Picks the right diagram for a stage and frames it identically for all five.
 *
 * The diagrams are lazily loaded: each is only SVG and Framer Motion, but there
 * is no reason to ship five of them in the initial homepage payload when the
 * hero already carries a 3D stack. `ssr: false` keeps them out of the server
 * render; the frame below reserves their height so nothing shifts when they
 * arrive.
 *
 * The caveat under each drawing is not decoration. Every one of these is an
 * authored illustration of an architecture, and saying so is the difference
 * between explaining a system and implying a recording of one.
 */
import { useEffect, useState, useRef } from 'react';
import { countLabel } from '@/lib/journey';
import dynamic from 'next/dynamic';

// A fixed-ratio placeholder, so lazy loading cannot cause layout shift.
const placeholder = () => <div className="w-full aspect-[320/200]" />;

const BuiltDiagram = dynamic(() => import('./diagrams/BuiltDiagram'), { ssr: false, loading: placeholder });
const VerifiedDiagram = dynamic(() => import('./diagrams/VerifiedDiagram'), {
  ssr: false,
  loading: placeholder,
});
const ResearchedDiagram = dynamic(() => import('./diagrams/ResearchedDiagram'), {
  ssr: false,
  loading: placeholder,
});
const SystemsDiagram = dynamic(() => import('./diagrams/SystemsDiagram'), {
  ssr: false,
  loading: placeholder,
});
const ContributedDiagram = dynamic(() => import('./diagrams/ContributedDiagram'), {
  ssr: false,
  loading: placeholder,
});

const DIAGRAMS = {
  'story-built': BuiltDiagram,
  'story-verified': VerifiedDiagram,
  'story-researched': ResearchedDiagram,
  'story-systems': SystemsDiagram,
  'story-contributed': ContributedDiagram,
};

const ink = {
  product: '#a3e3c3',
  security: '#edbd85',
  ai: '#e6d3a8',
  systems: '#b7dabc',
  'open-source': '#a0e3ac',
};
export default function StageDiagram({ stage, reduced = false }) {
  const Diagram = DIAGRAMS[stage.id];
  if (!Diagram) return null;
  return <Player key={stage.id} Diagram={Diagram} stage={stage} reduced={reduced} />;
}

function Player({ stage, Diagram, reduced }) {
  const figure = useRef(null);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState('scroll');
  const [visible, setVisible] = useState(true);
  const total = stage.steps.length;
  const last = step === total - 1;
  const current = stage.steps[step];
  const color = ink[stage.domain] ?? stage.color;
  const playing = mode === 'play' && !reduced;
  const follow = mode === 'scroll' && !reduced;

  useEffect(() => {
    const node = figure.current;
    if (!window.IntersectionObserver) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  // Visual progress is reversible and never captures wheel or touch events.
  // Touching any transport control hands the playhead over to the reader.
  useEffect(() => {
    if (!visible || !follow) return;
    let frame;
    const read = () => {
      frame = 0;
      const y = figure.current.getBoundingClientRect().top / innerHeight;
      const progress = Math.max(0, Math.min(1, (0.6 - y) / 0.6));
      setStep(Math.round(progress * (total - 1)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(read);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, [visible, follow, total]);
  useEffect(() => {
    if (!playing || !visible) return;
    const timer = setTimeout(
      () => {
        if (last) setMode('manual');
        else setStep(step + 1);
      },
      last ? 1700 : 2650,
    );
    return () => clearTimeout(timer);
  }, [step, last, playing, visible]);
  function jump(i) {
    setStep(i);
    setMode('manual');
  }
  function toggle() {
    if (playing) {
      setMode('manual');
      return;
    }
    if (last || follow) setStep(0);
    setMode('play');
  }
  return (
    <figure
      className="workflow"
      ref={figure}
      data-domain={stage.domain}
      style={{ '--ink-flow': color }}
      aria-label={stage.title + ' workflow'}
    >
      <div className="blueprint">
        <Diagram
          color={color}
          reduced={reduced || !visible}
          step={step}
          action={current.id}
          contributions={stage.contributionList}
        />
      </div>
      <div className="transport" role="group" aria-label="Workflow steps">
        {stage.steps.map((item, i) => (
          <button
            type="button"
            key={item.id}
            aria-pressed={i === step}
            aria-label={'Step ' + countLabel(i + 1) + ' ' + item.label}
            title={item.label}
            onClick={() => jump(i)}
          >
            {countLabel(i + 1)}
          </button>
        ))}
      </div>
      <div className="explain-step" aria-live={follow ? 'off' : 'polite'} aria-atomic="true">
        <strong>{current.label}</strong>
        <p key={step}>{current.detail}</p>
      </div>
      <div className="playback">
        {!reduced && (
          <button type="button" aria-pressed={follow} onClick={() => setMode(follow ? 'manual' : 'scroll')}>
            Follow scroll
          </button>
        )}
        <button
          type="button"
          aria-label="Previous workflow step"
          disabled={!step}
          onClick={() => jump(step - 1)}
        >
          ←
        </button>
        {!reduced && (
          <button type="button" onClick={toggle}>
            {playing ? 'Pause' : last ? 'Replay' : follow || step === 0 ? 'Play' : 'Resume'}
          </button>
        )}
        <button type="button" aria-label="Next workflow step" disabled={last} onClick={() => jump(step + 1)}>
          →
        </button>
      </div>
      <figcaption>{stage.caveat}</figcaption>
    </figure>
  );
}
