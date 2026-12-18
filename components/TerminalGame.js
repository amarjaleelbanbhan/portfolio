import { useState, useEffect } from 'react';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';

// Five pulses, one button. A keypress and a tap must work equally well.
export default function TerminalGame() {
  const quiet = usePrefersReducedMotion();
  const [playing, play] = useState(false);
  const [elapsed, tick] = useState(0);
  const [caught, save] = useState([]);
  const [paused, pause] = useState(false);
  const step = Math.floor(elapsed / 25);
  const active = playing && !paused && elapsed % 25 >= 8 && !caught.includes(step);
  const end = caught.length === 5 || elapsed >= 150;

  useEffect(() => {
    if (!playing || paused || end || quiet) return;
    const id = setInterval(() => tick((t) => t + 1), 100);
    const hide = () => {
      if (document.hidden) pause(true);
    };
    document.addEventListener('visibilitychange', hide);
    return () => {
      clearInterval(id);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [playing, paused, end, quiet]);

  function receive() {
    if (!playing || end) {
      play(true);
      tick(quiet ? 8 : 0);
      save([]);
      pause(false);
    } else if (active) {
      save([...caught, step]);
      if (quiet) tick(elapsed + 25);
    }
  }

  return (
    <section className="receiver" aria-labelledby="receiver-title">
      <p className="eyeline">A small detour</p>
      <h2 id="receiver-title">Catch a signal</h2>
      <p>
        {quiet
          ? 'Collect five signals at your own pace.'
          : 'You have 15 seconds. Tap Receive each time the signal comes through. Can you catch five?'}
      </p>
      <div className="receiver-strip">
        <svg viewBox="0 0 300 48" fill="none" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              transform={'translate(' + i * 60 + ' 0)'}
              stroke={caught.includes(i) ? '#72efda' : step === i && active ? '#f6cb96' : '#547176'}
              strokeWidth="2"
              d={
                caught.includes(i) || (step === i && active)
                  ? 'M0 24H15L21 15L26 39L32 3L39 29L44 24H60'
                  : 'M0 24h60'
              }
            />
          ))}
        </svg>
        <button
          type="button"
          className="night-button"
          data-active={active && !end}
          onClick={receive}
          aria-disabled={playing && !end && !active}
          onKeyDown={(e) => {
            if (e.repeat) e.preventDefault();
          }}
        >
          {end ? 'Play again' : !playing ? 'Start' : active ? 'Receive' : paused ? 'Paused' : 'Listening…'}
        </button>
        {playing && !end && !quiet && (
          <button type="button" className="night-button" onClick={() => pause(!paused)}>
            {paused ? 'Resume' : 'Pause'}
          </button>
        )}
        <output>
          {caught.length === 5
            ? 'All five received.'
            : end
              ? 'Time’s up. ' + caught.length + ' of 5 received.'
              : caught.length + ' / 5 received' + (active ? ' · Incoming signal' : '')}
        </output>
        {playing && !end && !quiet && <span aria-hidden="true">{Math.ceil((150 - elapsed) / 10)} s</span>}
      </div>
    </section>
  );
}
