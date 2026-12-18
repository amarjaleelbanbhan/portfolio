/**
 * Canonical content for /about.
 *
 * This file holds only what genuinely cannot be derived: how Amar describes his
 * own work, and which recorded engineering decisions are worth putting in front
 * of a reader first. Every factual thing on the page — education, credentials,
 * merged pull requests, the current FYP's stage, project statuses — is looked up
 * from the records it already lives in.
 *
 * The rule the page is built on: **a principle has to point at work that
 * demonstrates it.** "I care about failure modes" is something anyone can type.
 * Validation therefore requires every principle to reference real project slugs,
 * and every featured decision to resolve to a decision that actually exists in
 * that project's case study — so a claim about how Amar works cannot be added
 * here without the evidence for it existing somewhere else first.
 */

/** One paragraph of self-description. Kept as data so it is reviewable. */
export interface AboutIntro {
  id: string;
  body: string;
}

/**
 * A way of working, and the projects where it is visible.
 *
 * `projectSlugs` is required and validated. A principle that points at nothing
 * is an adjective.
 */
export interface EngineeringPrinciple {
  id: string;
  title: string;
  /** What it means in practice, in Amar's own terms. */
  body: string;
  /** Where a reader can see it. Validated against the project registry. */
  projectSlugs: string[];
}

/**
 * A recorded decision worth leading with.
 *
 * Both fields are validated: the project must exist, and it must actually carry
 * a case-study decision with this id. The decision's own text is never copied
 * here — it is read from the project record at render time, so this page and the
 * case study cannot disagree.
 */
export interface FeaturedDecision {
  projectSlug: string;
  decisionId: string;
}

/** A kind of work Amar is open to, stated plainly. */
export interface Opportunity {
  id: string;
  label: string;
  detail: string;
}

export const aboutIntro: AboutIntro[] = [
  {
    id: 'intro-who',
    body: 'I’m a software engineer and a computer science student at Sukkur IBA University. I keep coming back to the moment just after a demo ends.',
  },
  {
    id: 'intro-what',
    body: 'A field worker loses signal halfway through a report. A package update makes a warning disappear. A model gets the right answer for the wrong reason.',
  },
  {
    id: 'intro-how',
    body: 'That’s where I like to start designing. What does the person on the other side of the screen need to know now?',
  },
];

/**
 * How Amar works, each grounded in projects a reader can open.
 *
 * Deliberately about boundaries, evidence and failure rather than about
 * enthusiasm. Every one of these is visible in the linked case studies.
 */
export const engineeringPrinciples: EngineeringPrinciple[] = [
  {
    id: 'principle-boundaries',
    title: 'Who gets to decide?',
    body: 'In CortexWard I can ask a model for an explanation. I can’t let it decide how much we’ve verified. That distinction lives in the code. In SceneForge, I took the same idea into a preview that can display a scene without running it.',
    projectSlugs: ['cortexward', 'sceneforge', 'rodift'],
  },
  {
    id: 'principle-evidence',
    title: 'Did the fix work?',
    body: 'When VeriPatch changes a dependency, I want to see what the scanner says the second time. I run it in a container against the proposed change so I can compare the two reports.',
    projectSlugs: ['veripatch', 'cortexward', 'knowledgeguard'],
  },
  {
    id: 'principle-failure',
    title: 'What does “sent” mean?',
    body: 'A message can be waiting for a nearby phone, on its way, or acknowledged. If I call all three “sent”, I’ve taken away the one distinction the person holding the phone cares about.',
    projectSlugs: ['emergency-mesh', 'veripatch', 'rodift'],
  },
  {
    id: 'principle-reproducible',
    title: 'Could I get back to this number?',
    body: 'For KnowledgeGuard I committed the analysis script before I had the results. Keeping that trail let me retrace my steps and correct the conclusion I’d put first.',
    projectSlugs: ['knowledgeguard'],
  },
  {
    id: 'principle-shipping',
    title: 'Can someone else run it?',
    body: 'I think about the first command a stranger will run. For a tool like VeriPatch, that means packaging it for npm and explaining which parts need a scanner or a container runtime.',
    projectSlugs: ['veripatch', 'portfolio', 'rodift'],
  },
];

/**
 * Decisions to lead with. Read from the projects' own case studies at render
 * time; only the selection lives here.
 */
export const featuredDecisions: FeaturedDecision[] = [
  { projectSlug: 'cortexward', decisionId: 'cw-llm-cannot-verify' },
  { projectSlug: 'knowledgeguard', decisionId: 'kg-freeze-analysis' },
  { projectSlug: 'emergency-mesh', decisionId: 'em-label-simulation' },
  { projectSlug: 'veripatch', decisionId: 'veripatch-refuse-yarn-pnpm' },
];

/**
 * What Amar is open to.
 *
 * No claimed employment, clients, availability dates or rates — only the kinds
 * of work, which is the only thing that can be stated without inventing
 * something.
 */
export const opportunities: Opportunity[] = [
  {
    id: 'opp-engineering',
    label: 'Software engineering roles and internships',
    detail:
      'Product, backend, mobile or tooling work where correctness and maintenance matter as much as the first release.',
  },
  {
    id: 'opp-security-tools',
    label: 'Security and developer tooling',
    detail:
      'Static analysis, verification pipelines, CLIs and anything where the job is making an unclear signal trustworthy.',
  },
  {
    id: 'opp-research',
    label: 'Applied AI and research engineering',
    detail:
      'Retrieval systems, evaluation harnesses and experiment design — including the unglamorous half, which is making a result hold up.',
  },
  {
    id: 'opp-open-source',
    label: 'Open-source collaboration',
    detail:
      "Reading an unfamiliar codebase well enough to change it safely, under someone else's review and standards.",
  },
];

/**
 * The résumé summary.
 *
 * Kept here rather than on the page because it is a claim about Amar and
 * belongs with the other ones. Everything it says is evidenced elsewhere on the
 * site: the production platform, the published package, the executed study and
 * the merged upstream work all have records behind them.
 *
 * Numbers are deliberately absent — the résumé page derives its counts from the
 * contribution records, so this text cannot go stale when one more merges.
 */
export const resumeSummary =
  'Software engineer working across product engineering, security and developer tooling, applied AI, and systems. Computer Science student at Sukkur IBA University. Shipped a field issue-reporting platform now in production use, published a security CLI to npm, and ran a controlled study on evidence deficiency in retrieval-augmented generation — including publishing a correction against its own headline result. Contributes fixes upstream to projects maintained by other people, not only to personal repositories.';
