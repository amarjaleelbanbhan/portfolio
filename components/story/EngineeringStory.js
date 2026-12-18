import Link from 'next/link';
import { useCallback, useEffect, useState } from 'react';
import { getStoryStages, getCoreDomains } from '@/lib/content';
import { usePrefersReducedMotion } from '@/lib/useMediaQuery';
import EngineeringCore from '../engineering-core/EngineeringCore';
import StageDiagram from './StageDiagram';

const projects = getStoryStages();
const domains = getCoreDomains();
const names = {
  product: 'Product',
  security: 'Security',
  ai: 'Applied AI',
  systems: 'Systems',
  'open-source': 'Open source',
};
const examples = {
  product: [
    'RODIFT',
    'When a field worker reports an issue, who can see that it’s still open?',
    'I built a Flutter app for staff and a dashboard for managers. One of the most useful fixes was also the least visible. I corrected a query that left reports out of the totals.',
  ],
  security: [
    'VeriPatch',
    'Did that update actually fix the vulnerability?',
    'My CLI tries the patch in an isolated copy, runs the scanner again and checks whether the project still builds. The report separates what passed from what it couldn’t test.',
  ],
  ai: [
    'KnowledgeGuard',
    'Can a retrieval system tell what’s missing from its evidence?',
    'I paired five kinds of evidence problems with six ways to repair them. When I traced one promising result back to the way I’d built the test, I published a correction.',
  ],
  systems: [
    'Emergency Mesh',
    'Can a phone hold a message until another device comes into range?',
    'I’m exploring encrypted, offline messaging over Bluetooth. Single-hop chat works on phones. I still need to verify multi-hop delivery across devices. This is experimental software.',
  ],
  'open-source': [
    'Upstream fixes',
    'How small can a fix be and still prevent a bug from coming back?',
    'In Pydantic AI, I fixed a message-ordering bug and added a regression test. The test captures the order that a maintainer needs to preserve the next time that code changes.',
  ],
};

export default function EngineeringStory() {
  const [domain, setDomain] = useState('product');
  const [diagram, setDiagram] = useState(true);
  const [tour, setTour] = useState(true);
  const [run, setRun] = useState(0);
  const nextProject = useCallback(() => {
    setDomain((current) => {
      const i = projects.findIndex((p) => p.domain === current);
      return projects[(i + 1) % projects.length].domain;
    });
  }, []);
  const reduced = usePrefersReducedMotion();
  const stage = projects.find((p) => p.domain === domain);
  const [title, question, story] = examples[domain];

  useEffect(() => {
    function loadHash() {
      const selection = projects.find((item) => item.id === location.hash.slice(1));
      if (selection) {
        setDomain(selection.domain);
        setDiagram(true);
      }
    }
    loadHash();
    window.addEventListener('hashchange', loadHash);
    window.addEventListener('popstate', loadHash);
    return () => {
      window.removeEventListener('hashchange', loadHash);
      window.removeEventListener('popstate', loadHash);
    };
  }, []);

  // Passive playback never writes history or scrolls the visitor back to a tab.
  function choose(value) {
    const project = projects.find((p) => p.domain === value);
    if (!project || value === domain) return;
    setDomain(value);
    history.replaceState(history.state, '', '#' + project.id);
  }

  return (
    <section id="engineering-story" className="wrap stories" aria-labelledby="engineering-story-heading">
      <div id="projects">
        <p className="eyeline">Five questions I kept asking</p>
        <h2 className="section-heading" id="engineering-story-heading">
          How my projects work
        </h2>
      </div>
      <div className="project-tabs" role="group" aria-label="Choose a field">
        {projects.map((p) => (
          <button
            type="button"
            key={p.id}
            id={p.id}
            aria-pressed={p.domain === domain}
            onClick={() => {
              choose(p.domain);
              setDiagram(true);
            }}
            aria-controls="in-focus"
          >
            {names[p.domain]}
          </button>
        ))}
      </div>
      <div className="story-layout">
        <div
          className="story-copy"
          id="in-focus"
          aria-live={tour && diagram && !reduced ? 'off' : 'polite'}
          onFocus={() => setTour(false)}
          key={stage.id}
        >
          <p className="eyeline">{title}</p>
          <h3>{question}</h3>
          <p>{story}</p>
          <div className="bookmarks">
            <Link href={stage.project ? '/work/' + stage.project.slug : '/open-source'}>
              {stage.project ? 'Read case study' : 'View pull requests'}
            </Link>
            {stage.project && (
              <Link href={stage.href}>{domain === 'ai' ? 'Research notes' : 'Project details'}</Link>
            )}
          </div>
          <details
            onToggle={(e) => {
              if (e.currentTarget.open) setTour(false);
            }}
          >
            <summary>Read all steps</summary>
            <ol>
              {stage.steps.map((step) => (
                <li key={step.id}>
                  <strong>{step.label}</strong> {step.detail}
                </li>
              ))}
            </ol>
          </details>
        </div>
        <div className="stellar-window">
          <div className="view-modes" role="group" aria-label="Project visual">
            <button type="button" aria-pressed={diagram} onClick={() => setDiagram(true)}>
              Workflow
            </button>
            <button type="button" aria-pressed={!diagram} onClick={() => setDiagram(false)}>
              Orbit map
            </button>
          </div>
          {diagram ? (
            <>
              <div className="tour-line">
                <span>
                  <b>
                    {String(projects.indexOf(stage) + 1).padStart(2, '0')} /{' '}
                    {String(projects.length).padStart(2, '0')}
                  </b>{' '}
                  {title}
                </span>
                {!reduced && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!tour) setRun((v) => v + 1);
                      setTour((v) => !v);
                    }}
                  >
                    {tour ? 'Pause tour' : 'Play all'}
                  </button>
                )}
              </div>
              <StageDiagram
                key={stage.id + run}
                stage={stage}
                reduced={reduced}
                tour={tour}
                onStop={() => setTour(false)}
                onAdvance={nextProject}
              />
            </>
          ) : (
            <EngineeringCore
              domains={domains}
              active={domain}
              onSelect={choose}
              onExplore={() => setDiagram(true)}
              title={title}
            />
          )}
        </div>
      </div>
    </section>
  );
}
