import { useState } from 'react';
import Link from 'next/link';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Chapter, Landscape } from '@/components/journey/Chapter';
import EvidenceLedger from '@/components/research/EvidenceLedger';
import ResearchEntry from '@/components/research/ResearchEntry';
import { EVIDENCE_ORDER, EVIDENCE_STATE } from '@/components/research/evidenceStates';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import { getResearchCategories, getResearchOverviews } from '@/lib/content';

const overviews = getResearchOverviews();
const categories = getResearchCategories();
const focus = overviews.find((entry) => entry.research.slug === 'knowledgeguard');

function Observation() {
  const [correction, setCorrection] = useState(true);
  if (!focus?.research.corrections?.length) return null;
  return (
    <section className="observation" id="observation" aria-labelledby="observation-title">
      <div>
        <p className="eyeline">KnowledgeGuard / EGB</p>
        <h2 id="observation-title">A score can stay the same and still change its meaning.</h2>
        <div className="project-tabs" role="group" aria-label="Compare interpretations">
          <button type="button" aria-pressed={!correction} onClick={() => setCorrection(false)}>
            First reading
          </button>
          <button type="button" aria-pressed={correction} onClick={() => setCorrection(true)}>
            After rechecking
          </button>
        </div>
      </div>
      <div aria-live="polite">
        <div className="ablation" aria-hidden="true" data-recheck={correction}>
          <div className="ablation-steps">
            <span>With conflict</span>
            <i />
            <strong>Score</strong>
          </div>
          <div className="ablation-steps">
            <span>Conflict removed</span>
            <i />
            <strong>{correction ? 'Same score' : '?'}</strong>
          </div>
        </div>
        <p key={String(correction)}>
          {correction
            ? 'I took the conflict away. The method scored exactly the same. The passages I’d added carried two clues in their wording. I could report the number, but I couldn’t say the model had resolved a disagreement.'
            : 'One pairing stood out in my study. When passages disagreed, asking the system to arbitrate seemed promising. I needed to know whether the disagreement itself explained the result.'}
        </p>
        <div className="bookmarks">
          <Link href={focus.caseStudyHref + '#correction'}>Read the correction</Link>
          <Link href={focus.caseStudyHref + '#experiment'}>Inspect the experiment</Link>
        </div>
      </div>
    </section>
  );
}

export default function Research() {
  const reduced = usePrefersReducedMotion();
  return (
    <div>
      <Seo
        title="Research | Amar Jaleel"
        description="The KnowledgeGuard retrieval study and its correction, security verification tools, Bluetooth experiments, interactive learning and the SCAR-OS proposal."
        path="/research"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <div className="vista">
          <Landscape name="antenna" priority />
          <div className="wrap">
            <Chapter number={3} />
            <h1 className="big-title">
              What did I<br />
              measure?
            </h1>
            <p className="intro">
              One result made me go back and question how I’d built the test. That’s where I want to start.
            </p>
            <div className="bookmarks">
              <a href="#observation">The finding</a>
              <a href="#ledger">All {overviews.length} studies and proposals</a>
            </div>
          </div>
        </div>
        <div className="wrap research-log">
          <Observation />
          <EvidenceLedger overviews={overviews} reduced={reduced} />
          <details className="method-key">
            <summary>How I classify the work</summary>
            {categories.map((c) => (
              <p key={c.category}>
                <strong>{c.label}</strong> {c.description} {c.test}
              </p>
            ))}
            <p>Totals across {overviews.length} entries</p>
            <ul>
              {EVIDENCE_ORDER.map((key) => (
                <li key={key}>
                  {EVIDENCE_STATE[key].label} ({overviews.reduce((n, o) => n + o.counts[key], 0)})
                </li>
              ))}
            </ul>
          </details>
          {overviews.map((overview) => (
            <ResearchEntry key={overview.research.slug} overview={overview} reduced={reduced} />
          ))}
          <p className="source-note">
            KnowledgeGuard’s repository is private. I can share scores and statistics. The original passages,
            prompts, questions and answers stay private. The separate public demo uses synthetic examples.
          </p>
        </div>
      </main>
      <Footer />
    </div>
  );
}
