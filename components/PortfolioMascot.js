import { getAllProjects, getAllSkills, getContributionStats, getProfile } from '@/lib/content';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';

const DIRECTIONS = [
  ['0% 0%', '50% 0%', '100% 0%'],
  ['0% 50%', '50% 50%', '100% 50%'],
  ['0% 100%', '50% 100%', '100% 100%'],
];
const stats = getContributionStats();
const INITIAL_MESSAGE = {
  role: 'assistant',
  text: "Hi, I'm Amar's portfolio assistant. Ask me about his projects, research, skills, or experience.",
};
const SUGGESTIONS = ['What is Amar building?', 'Tell me about his research', 'What has he contributed to?'];

const PRESET_FALLBACKS = {
  'What is Amar building?':
    'Amar builds across product engineering, AI, security, and systems. His current portfolio highlights RODIFT, a field-reporting platform in production; VeriPatch, a released npm tool for verifying security fixes; KnowledgeGuard, a completed controlled RAG study; and Emergency Mesh, which is in active development.',
  'Tell me about his research':
    'Amar’s completed KnowledgeGuard study tested whether a RAG system can classify deficient evidence and use that diagnosis to choose a repair. Oracle routing improved F1 by 6.6 points, but routing from a real detector scored below a type-agnostic approach, so the result does not yet show a practical benefit. The study also reports limits around one corpus and an unfinished replication.',
  'What has he contributed to?':
    'The portfolio records ' +
    stats.merged +
    ' merged pull requests and ' +
    stats.open +
    ' open ones across ' +
    stats.repositories +
    ' repositories as of ' +
    stats.verifiedAsOf +
    '. They include a message-ordering fix in Pydantic AI and per-test repeat support in Promptfoo.',
};

function lookUp(question) {
  const q = question.toLowerCase();
  const item = getAllProjects().find((p) =>
    [p.title, p.shortTitle, p.slug].some((n) => n && q.includes(n.toLowerCase())),
  );
  if (item) return item.title + ' — ' + item.summary;
  if (/open source|contribut|pull request|github/.test(q)) return PRESET_FALLBACKS[SUGGESTIONS[2]];
  if (/research|study|rag/.test(q)) return PRESET_FALLBACKS[SUGGESTIONS[1]];
  if (/contact|email|hire/.test(q))
    return 'Email Amar at ' + getProfile().email + ' or open Contact for other ways to reach him.';
  const tool = getAllSkills().find((t) => q.split(/\s+|[?,!]/).includes(t.name.toLowerCase()));
  if (tool) {
    const related = getAllProjects().filter((p) => p.technologies?.includes(tool.slug));
    if (related.length)
      return (
        tool.name +
        ' appears in ' +
        related
          .slice(0, 6)
          .map((p) => p.title)
          .join(', ') +
        '. See Skills for details.'
      );
  }
  if (/skill|tools|stack/.test(q))
    return 'Open Skills to trace each tool back to the project that uses it. Try Python, Flutter or TypeScript.';
  if (/project|building|work|amar/.test(q)) return PRESET_FALLBACKS[SUGGESTIONS[0]];
  return 'I couldn’t match that to this portfolio. Try a project name, research, open source or contact.';
}

export default function PortfolioMascot() {
  const still = usePrefersReducedMotion();
  const { asPath } = useRouter();
  const [direction, setDirection] = useState([1, 1]);
  const [reacting, setReacting] = useState(false);
  const [anchorVisible, setAnchorVisible] = useState(asPath?.split('?')[0] === '/');
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const directionRef = useRef('1:1');
  const reactionTimer = useRef(null);
  const inputRef = useRef(null);
  const messagesRef = useRef(null);

  useEffect(() => {
    const anchor = document.querySelector('[data-portfolio-mascot-anchor]');
    if (!anchor || !window.IntersectionObserver) {
      setAnchorVisible(false);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        const visible = entry.isIntersecting;
        setAnchorVisible(visible);
        if (visible) {
          directionRef.current = '1:1';
          setDirection([1, 1]);
        }
      },
      { threshold: 0.05 },
    );
    observer.observe(anchor);
    return () => observer.disconnect();
  }, [asPath]);

  useEffect(() => {
    if (still) return;
    const finePointer = window.matchMedia('(pointer: fine)');
    if (!finePointer.matches) return undefined;

    let frame = 0;
    let latestPointer = null;
    const updateGaze = () => {
      frame = 0;
      if (!latestPointer) return;

      const mascots = [
        ...document.querySelectorAll('[data-portfolio-mascot], [data-portfolio-mascot-anchor]'),
      ];
      const isUsableMascot = (element) => {
        const bounds = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        return (
          bounds.width > 0 &&
          bounds.height > 0 &&
          bounds.bottom > 0 &&
          bounds.right > 0 &&
          bounds.top < window.innerHeight &&
          bounds.left < window.innerWidth &&
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          Number(style.opacity) > 0 &&
          style.pointerEvents !== 'none'
        );
      };
      const mascot =
        mascots.find((element) => element.matches('[data-portfolio-mascot]') && isUsableMascot(element)) ||
        mascots.find(isUsableMascot);
      if (!mascot) return;
      const bounds = mascot.getBoundingClientRect();
      const dx = (latestPointer.x - (bounds.left + bounds.width / 2)) / bounds.width;
      const dy = (latestPointer.y - (bounds.top + bounds.height / 2)) / bounds.height;
      const col = dx < -0.28 ? 0 : dx > 0.28 ? 2 : 1;
      const row = dy < -0.28 ? 0 : dy > 0.28 ? 2 : 1;
      const key = `${row}:${col}`;
      const backgroundPosition = DIRECTIONS[row][col];
      document
        .querySelectorAll('[data-portfolio-mascot-anchor] .portfolio-mascot__sprite')
        .forEach((sprite) => {
          sprite.style.backgroundPosition = backgroundPosition;
        });

      if (key !== directionRef.current) {
        directionRef.current = key;
        setDirection([row, col]);
      }
    };
    let scrollRefresh = 0;
    const scheduleGaze = () => {
      if (latestPointer && !frame) frame = window.requestAnimationFrame(updateGaze);
    };
    const onScroll = () => {
      scheduleGaze();
      window.clearTimeout(scrollRefresh);
      scrollRefresh = window.setTimeout(scheduleGaze, 180);
    };
    const onPointerMove = (event) => {
      latestPointer = { x: event.clientX, y: event.clientY };
      scheduleGaze();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', scheduleGaze, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', scheduleGaze);
      window.clearTimeout(scrollRefresh);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [still]);

  // Touch devices have no cursor to follow. Once the hero has scrolled away,
  // let the docked portrait make occasional, small gaze changes instead.
  useEffect(() => {
    if (anchorVisible || open || still) return undefined;

    const mobileTouch = window.matchMedia('(max-width: 767px) and (pointer: coarse)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (!mobileTouch.matches || reducedMotion.matches) return undefined;

    const gazeDirections = ['1:0', '1:2', '0:1', '2:1', '1:1'];
    let lastDirection = directionRef.current;
    let timer;

    const glance = () => {
      if (document.visibilityState === 'visible') {
        const choices = gazeDirections.filter((key) => key !== lastDirection);
        const key = choices[Math.floor(Math.random() * choices.length)] || '1:1';
        lastDirection = key;
        const [row, col] = key.split(':').map(Number);
        directionRef.current = key;
        setDirection([row, col]);
      }
      timer = window.setTimeout(glance, 1700 + Math.random() * 1300);
    };

    timer = window.setTimeout(glance, 900 + Math.random() * 700);
    return () => window.clearTimeout(timer);
  }, [anchorVisible, open, still]);

  useEffect(() => () => window.clearTimeout(reactionTimer.current), []);
  useEffect(() => {
    const openAssistant = () => setOpen(true);
    window.addEventListener('portfolio-assistant:open', openAssistant);
    return () => window.removeEventListener('portfolio-assistant:open', openAssistant);
  }, []);
  useEffect(() => {
    if (!open) return;
    const button = document.activeElement;
    inputRef.current?.focus();
    return () => {
      if (button?.isConnected) button.focus({ preventScroll: true });
    };
  }, [open]);
  useEffect(() => {
    const list = messagesRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, busy]);
  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const react = () => {
    setReacting(true);
    window.clearTimeout(reactionTimer.current);
    reactionTimer.current = window.setTimeout(() => setReacting(false), 520);
  };

  const sendMessage = async (event, suggestedText) => {
    event?.preventDefault();
    const question = String(suggestedText ?? draft).trim();
    if (!question || busy) return;

    const nextMessages = [...messages, { role: 'user', text: question }];
    setMessages(nextMessages);
    setDraft('');
    setBusy(true);

    try {
      const response = await fetch('/api/portfolio-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages
            .filter((message, index) => index > 0 || message.role !== 'assistant')
            .slice(-6)
            .map((message) => ({ role: message.role, text: message.text })),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'I could not answer just now. Please try again.');
      setMessages((current) => [...current, { role: 'assistant', text: data.reply }]);
    } catch {
      const fallback = PRESET_FALLBACKS[suggestedText] || lookUp(question);
      const safeMessage = 'From the portfolio · ' + fallback;
      setMessages((current) => [...current, { role: 'assistant', text: safeMessage }]);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      {open && (
        <section
          className="portfolio-assistant-panel"
          role="dialog"
          aria-modal="false"
          aria-labelledby="portfolio-assistant-title"
        >
          <header className="portfolio-assistant-header">
            <div>
              <p className="font-code text-[10px] uppercase tracking-[0.2em] text-neon-cyan mb-1">
                Portfolio assistant
              </p>
              <h2 id="portfolio-assistant-title" className="text-sm font-semibold text-white">
                Ask about Amar
              </h2>
            </div>
            <button
              type="button"
              className="portfolio-assistant-close"
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              ×
            </button>
          </header>

          <div className="portfolio-assistant-messages" ref={messagesRef} aria-live="polite">
            {messages.map((message, index) => (
              <div
                className={`portfolio-assistant-message${message.role === 'user' ? ' is-user' : ''}`}
                key={`${message.role}-${index}`}
              >
                {message.text}
              </div>
            ))}
            {busy && (
              <div className="portfolio-assistant-message" role="status">
                Thinking…
              </div>
            )}
          </div>

          {messages.length === 1 && (
            <div className="portfolio-assistant-suggestions" aria-label="Suggested questions">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  type="button"
                  key={suggestion}
                  className="portfolio-assistant-suggestion"
                  onClick={() => sendMessage(null, suggestion)}
                  disabled={busy}
                >
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          <form className="portfolio-assistant-form" onSubmit={sendMessage}>
            <textarea
              ref={inputRef}
              className="portfolio-assistant-input"
              rows={1}
              maxLength={1200}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
              placeholder="Ask about Amar's work…"
              aria-label="Your question"
              disabled={busy}
            />
            <button className="portfolio-assistant-send" type="submit" disabled={busy || !draft.trim()}>
              {busy ? '…' : 'Send'}
            </button>
          </form>
          <p className="portfolio-assistant-note">
            An external AI service processes your question. Keep private details out of the chat.
          </p>
        </section>
      )}

      <button
        type="button"
        className={`portfolio-mascot portfolio-assistant-trigger${reacting ? ' is-reacting' : ''}${anchorVisible ? ' is-hidden' : ''}`}
        data-portfolio-mascot
        hidden={anchorVisible}
        tabIndex={anchorVisible ? -1 : 0}
        aria-label="Ask Amar's portfolio assistant"
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Ask about Amar"
        onClick={() => {
          react();
          setOpen(true);
        }}
      >
        <span
          className="portfolio-mascot__sprite"
          aria-hidden="true"
          style={{ backgroundPosition: DIRECTIONS[direction[0]][direction[1]] }}
        />
      </button>
    </>
  );
}
