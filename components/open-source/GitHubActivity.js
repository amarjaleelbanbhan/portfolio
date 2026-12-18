import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import snapshot from '@/content/github-calendar.json';
import { expandCalendar, activitySummary } from '@/lib/githubCalendar';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import useInViewport from '@/lib/useInViewport';
import useDocumentVisible from '@/lib/useDocumentVisible';

const short = new Intl.DateTimeFormat('en-GB', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});
const month = new Intl.DateTimeFormat('en-GB', { month: 'short', timeZone: 'UTC' });
const format = (date) => short.format(Date.parse(date));
const countLabel = (n) => n.toLocaleString('en-US') + ' contribution' + (n === 1 ? '' : 's');
const label = (day) => format(day.date) + ' · ' + countLabel(day.count);

function useActivity() {
  // The checked-in public snapshot keeps navigation instant, including when
  // GitHub is unavailable. All displayed dates come from the data itself.
  const [data, setData] = useState(snapshot);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/github-calendar', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((value) => {
        if (value?.days?.length === 365 && value.start >= snapshot.start) setData(value);
      })
      .catch(() => {}); // Keep the dated snapshot on a network error or abort.
    return () => controller.abort();
  }, []);
  return useMemo(() => expandCalendar(data), [data]);
}

export function GitHubStrip() {
  const days = useActivity().slice(-84);
  const { active } = activitySummary(days);
  return (
    <Link className="github-strip" href="/open-source#github-activity">
      <span>
        GitHub activity <small>{active} active days in 12 weeks</small>
      </span>
      <span className="mini-calendar" aria-hidden="true">
        {days.map((day) => (
          <i key={day.date} data-level={day.level} />
        ))}
      </span>
      <span className="sr-only">Through {format(days.at(-1).date)}. Explore the full year.</span>
    </Link>
  );
}

export default function GitHubActivity() {
  const days = useActivity();
  const end = days.length - 1;
  const [index, setIndex] = useState(end);
  const [running, setRunning] = useState(false);
  const [hover, setHover] = useState(null);
  const [section, visible] = useInViewport({ rootMargin: '0px' });
  const inTab = useDocumentVisible();
  const quiet = usePrefersReducedMotion();
  const chart = useRef(null);
  const summary = useMemo(() => activitySummary(days), [days]);
  const first = new Date(days[0].date).getUTCDay();
  const columns = Math.ceil((first + days.length) / 7);
  const tracing = running && !quiet;
  const replay = tracing && visible && inTab;
  const selected = days[hover ?? index];
  const last = days[end].date;
  const inspect = (i) => {
    setRunning(false);
    setHover(null);
    setIndex(Math.max(0, Math.min(end, i)));
  };

  useEffect(() => {
    const box = chart.current;
    const align = () => {
      // Scroll only inside the chart. Never take over the page on touch.
      const width = box.clientWidth;
      const center = (box.scrollWidth * (Math.floor((first + index) / 7) + 0.5)) / columns;
      if (center < box.scrollLeft + 15 || center > box.scrollLeft + width - 15) {
        box.scrollLeft = center - width * (tracing ? 0.25 : 0.5);
      }
    };
    align();
    window.addEventListener('resize', align);
    return () => window.removeEventListener('resize', align);
  }, [index, first, columns, tracing]);

  useEffect(() => {
    if (!replay) return;
    const timer = setTimeout(() => {
      if (index === end) setRunning(false);
      else setIndex(Math.min(end, index + 7));
    }, 195);
    return () => clearTimeout(timer);
  }, [index, end, replay]);

  function navigate(event) {
    const move = { ArrowRight: 7, ArrowLeft: -7, ArrowDown: 1, ArrowUp: -1, Home: -end, End: end };
    if (!Object.hasOwn(move, event.key)) return;
    event.preventDefault();
    const target = Math.max(0, Math.min(end, index + move[event.key]));
    inspect(target);
    chart.current.querySelectorAll('button')[target].focus({ preventScroll: true });
  }

  return (
    <section className="activity" id="github-activity" aria-labelledby="activity-title" ref={section}>
      <header>
        <div>
          <p className="eyeline">GitHub activity</p>
          <h2 id="activity-title">{summary.total.toLocaleString('en-US')} contributions</h2>
          <p>
            {summary.active} active days · Longest streak of {summary.longest} days
          </p>
        </div>
        <a href="https://github.com/amarjaleelbanbhan">@amarjaleelbanbhan</a>
      </header>
      <div className="calendar-field">
        <div className="week-ticks" aria-hidden="true">
          <span>Mon</span>
          <span>Wed</span>
          <span>Fri</span>
        </div>
        <div
          className="calendar-pan"
          ref={chart}
          role="group"
          aria-label="Daily contributions"
          aria-describedby="graph-guide"
          onPointerLeave={() => setHover(null)}
          onKeyDown={navigate}
          onTouchStart={() => {
            setRunning(false);
            setHover(null);
          }}
        >
          <div className="calendar-matrix" style={{ '--columns': columns }}>
            {days.map((day, i) => {
              const column = Math.floor((first + i) / 7) + 1;
              const row = ((first + i) % 7) + 2;
              return (
                <button
                  key={i}
                  data-level={day.level}
                  type="button"
                  aria-label={label(day)}
                  aria-pressed={index === i}
                  tabIndex={index === i ? 0 : -1}
                  data-week={tracing && Math.abs(i - index) < 7 && i <= index ? 'tracing' : undefined}
                  data-future={tracing && i > index ? 'dim' : undefined}
                  style={{ gridColumn: column, gridRow: row }}
                  onPointerEnter={(event) => {
                    if (event.pointerType === 'mouse' && !tracing) setHover(i);
                  }}
                  onClick={() => inspect(i)}
                />
              );
            })}
            {days.map((day, i) => {
              if (!day.date.endsWith('-01')) return null;
              const column = Math.floor((first + i) / 7) + 1;
              if (column >= columns) return null;
              return (
                <span
                  key={day.date}
                  aria-hidden="true"
                  style={{ gridColumn: column + ' / span 2', gridRow: 1 }}
                >
                  {month.format(Date.parse(day.date))}
                </span>
              );
            })}
          </div>
        </div>
      </div>
      <div className="calendar-controls">
        <div className="day-readout">
          <button
            type="button"
            aria-label="Previous day"
            disabled={index === 0}
            onClick={() => inspect(index - 1)}
          >
            ←
          </button>
          <output aria-live={tracing || hover !== null ? 'off' : 'polite'}>
            <time dateTime={selected.date}>{format(selected.date)}</time>
            <strong>{countLabel(selected.count)}</strong>
          </output>
          <button
            type="button"
            aria-label="Next day"
            disabled={index === end}
            onClick={() => inspect(index + 1)}
          >
            →
          </button>
        </div>
        <div className="calendar-actions">
          {!quiet && (
            <button
              type="button"
              onClick={() => {
                if (!tracing) {
                  setHover(null);
                  setIndex(6);
                }
                setRunning(!tracing);
              }}
            >
              {tracing ? 'Stop replay' : 'Replay year'}
            </button>
          )}
          <button type="button" onClick={() => inspect(summary.peak)}>
            Busiest day
          </button>
          <button type="button" onClick={() => inspect(end)}>
            Latest
          </button>
        </div>
      </div>
      <footer>
        <p id="graph-guide">
          Select a day or use the arrow keys.{' '}
          <span>
            {format(days[0].date)} to {format(last)}
          </span>
        </p>
        <div className="levels">
          Less
          {[0, 1, 2, 3, 4].map((n) => (
            <i aria-hidden="true" data-level={n} key={n} />
          ))}
          More
        </div>
      </footer>
    </section>
  );
}
