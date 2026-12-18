import Outgoing from '@/components/journey/Outgoing';
import Link from 'next/link';
import { motion } from 'framer-motion';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Education from '@/components/Education';
import { Chapter } from '@/components/journey/Chapter';
import Image from 'next/image';
import DecisionCard from '@/components/about/DecisionCard';

import { statusLabel } from '@/components/ui/StatusBadge';
import { fadeUp } from '@/lib/motion';
import {
  getAboutIntro,
  getContributionStats,
  getCredentialsByIssuer,
  getCredentialCount,
  getCurrentFocus,
  getEngineeringPrinciples,
  getFeaturedCredentials,
  getFeaturedDecisions,
  getOpportunities,
  getProfile,
  getSocialLinks,
} from '@/lib/content';

const profile = getProfile();
const intro = getAboutIntro();
const principles = getEngineeringPrinciples();
const decisions = getFeaturedDecisions();
const focus = getCurrentFocus();
const opportunities = getOpportunities();
const featuredCredentials = getFeaturedCredentials();
const credentialTotal = getCredentialCount();
const credentialsByIssuer = getCredentialsByIssuer();
const contributions = getContributionStats();
const socials = getSocialLinks();

function SectionHeading({ id, label, title, lede }) {
  return (
    <motion.div {...fadeUp()} className="mb-6">
      {label && <p className="section-label">{label}</p>}
      <h2 id={id} className="text-xl sm:text-2xl font-bold text-slate-50 tracking-tight">
        {title}
      </h2>
      {lede && <p className="mt-2 text-sm text-slate-400 leading-relaxed max-w-2xl">{lede}</p>}
    </motion.div>
  );
}

export default function About() {
  return (
    <>
      <Seo
        title="About — Amar Jaleel, Software Engineer"
        description="Software engineer across product, security tooling, applied AI research and systems. Engineering philosophy shown through real decisions and what each one cost."
        path="/about"
        type="profile"
      />
      <div className="min-h-screen flex flex-col bg-transparent">
        <Navbar />
        <main id="main-content" tabIndex={-1} className="flex-1 section-container">
          <section className="person" aria-labelledby="about-heading">
            <div>
              <Chapter number={6} />
              <h1 id="about-heading" className="big-title">
                I’m {profile.name.split(' ')[0]}.
              </h1>
              {intro.map(({ id, body }) => (
                <p key={id} className="intro">
                  {body}
                </p>
              ))}
              <div className="bookmarks">
                <Link href="/resume">My résumé</Link>
                <a href="#decisions-heading">Four choices I made</a>
                <Link href="/contact">Contact me</Link>
              </div>
            </div>
            <figure>
              <Image
                src="/images/hero-portrait.jpg"
                width={900}
                height={1200}
                priority
                sizes="(min-width: 850px) 36vw, 80vw"
                alt={profile.name}
              />
              <svg viewBox="0 0 500 530" aria-hidden="true">
                <g transform="rotate(-32 250 265)" fill="none" stroke="currentColor" strokeWidth=".9">
                  <ellipse cx="250" cy="265" rx="282" ry="133" strokeDasharray="520 530 70 470" />
                  <ellipse cx="250" cy="265" rx="270" ry="128" strokeDasharray="1 6" />
                  <circle cx="532" cy="265" r="5" fill="currentColor" />
                  <circle cx="-20" cy="265" r="4" />
                </g>
              </svg>
              <figcaption>
                {profile.name} &nbsp; / &nbsp; {profile.location}
              </figcaption>
            </figure>
          </section>

          {/* ── How I work ── */}
          <section aria-labelledby="principles-heading" className="mb-16 pt-10 border-t border-white/5">
            <SectionHeading
              id="principles-heading"
              label={'// how i work'}
              title="What I look for after the demo"
            />
            <ol className="notes">
              {principles.map((principle, index) => (
                <motion.li
                  key={principle.id}
                  {...fadeUp({ delay: Math.min(index, 4) * 0.04 })}
                  className="surface-card p-5"
                >
                  <h3 className="text-base font-semibold text-slate-100 m-0 mb-2">{principle.title}</h3>
                  <p className="text-sm text-slate-400 leading-relaxed m-0 max-w-3xl">{principle.body}</p>
                  <ul className="list-none m-0 p-0 mt-3 flex flex-wrap items-center gap-2">
                    <li className="font-code text-[10px] uppercase tracking-[0.2em] text-slate-600">
                      Visible in
                    </li>
                    {principle.projects.map((project) => (
                      <li key={project.slug}>
                        <Link href={project.href} className="note-link">
                          {project.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </motion.li>
              ))}
            </ol>
          </section>

          {/* ── Decisions ── */}
          <section aria-labelledby="decisions-heading" className="mb-16 pt-10 border-t border-white/5">
            <SectionHeading
              id="decisions-heading"
              label={'// judgement'}
              title="Four choices and what I gave up"
            />
            <div className="grid gap-4 md:grid-cols-2">
              {decisions.map((decision, index) => (
                <DecisionCard key={decision.id} decision={decision} index={index} />
              ))}
            </div>
          </section>

          {/* ── Current focus ── */}
          <section aria-labelledby="focus-heading" className="mb-16 pt-10 border-t border-white/5">
            <SectionHeading id="focus-heading" label={'// right now'} title="On my desk" />
            <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2">
              {focus.map((item, index) => (
                <motion.li
                  key={item.key}
                  {...fadeUp({ delay: Math.min(index, 4) * 0.04 })}
                  className="surface-card p-4"
                >
                  <div className="flex items-baseline gap-2 flex-wrap mb-1.5">
                    <Link
                      href={item.href}
                      className="text-sm font-semibold text-slate-100 hover:text-neon-cyan transition-colors min-h-[44px] sm:min-h-[28px] inline-flex items-center"
                    >
                      {item.label}
                    </Link>
                  </div>
                  <p className="font-code text-[10px] uppercase tracking-wider text-slate-500 m-0 mb-1.5">
                    {statusLabel(item.stage) ?? item.stage}
                  </p>
                  <p className="text-xs text-slate-400 leading-relaxed m-0">{item.detail}</p>
                </motion.li>
              ))}
            </ul>
          </section>

          {/* ── Education ──
              The homepage timeline, reused. One implementation, one source. */}
          <section aria-labelledby="education-heading" className="pt-10 border-t border-white/5">
            <h2 id="education-heading" className="sr-only">
              Education
            </h2>
            <Education />
          </section>

          {/* ── Collaboration and research ── */}
          <section aria-labelledby="collaboration-heading" className="mb-16 pt-10 border-t border-white/5">
            <SectionHeading
              id="collaboration-heading"
              label={'// working with others'}
              title="Working in public"
            />
            <div className="grid gap-4 md:grid-cols-2">
              <motion.div {...fadeUp()} className="surface-card p-5">
                <h3 className="text-base font-semibold text-slate-100 m-0 mb-2">
                  Open-source collaboration
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed m-0">
                  {contributions.merged} merged pull requests into codebases maintained by other people,
                  across {contributions.repositories} repositories
                  {contributions.open > 0 && `, with ${contributions.open} still open`}. I like the part
                  where I have to explain a change to the person who’ll be maintaining it long after my pull
                  request is closed.
                </p>
                <Link
                  href="/open-source"
                  className="mt-3 font-code text-xs font-semibold text-neon-green hover:text-white transition-colors min-h-[44px] inline-flex items-center"
                >
                  See every contribution →
                </Link>
              </motion.div>

              <motion.div {...fadeUp({ delay: 0.05 })} className="surface-card p-5">
                <h3 className="text-base font-semibold text-slate-100 m-0 mb-2">
                  Research and the final-year project
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed m-0">
                  I published a correction to my KnowledgeGuard study after a second look at the same data.
                  My final-year project, SCAR-OS, is still a proposal. I’m working through the research and
                  architecture.
                </p>
                <Link
                  href="/research"
                  className="mt-3 font-code text-xs font-semibold text-neon-cyan hover:text-white transition-colors min-h-[44px] inline-flex items-center"
                >
                  Read the research →
                </Link>
              </motion.div>
            </div>
          </section>

          {/* ── Credentials ──
              Deliberately near the bottom and deliberately small. Supporting
              evidence, and the issuer split is counted rather than claimed —
              this set was once described as "11 Google certifications" and is
              nine Google and two Udemy. */}
          <section aria-labelledby="credentials-heading" className="mb-16 pt-10 border-t border-white/5">
            <SectionHeading
              id="credentials-heading"
              label={'// supporting evidence'}
              title="Selected credentials"
              lede={`${credentialTotal} in total — ${credentialsByIssuer
                .map((group) => `${group.count} ${group.issuer}`)
                .join(', ')}.`}
            />
            <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2">
              {featuredCredentials.map((credential, index) => (
                <motion.li
                  key={credential.id}
                  {...fadeUp({ delay: Math.min(index, 4) * 0.04 })}
                  className="surface-card p-4 flex items-start gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-100 m-0 leading-snug">{credential.title}</p>
                    <p className="font-code text-[11px] text-slate-500 m-0 mt-1">
                      {credential.issuer} · {credential.issuedAt}
                    </p>
                    <a
                      href={credential.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-code text-[11px] mt-1.5 min-h-[44px] sm:min-h-[28px] inline-flex items-center hover:brightness-125 transition-[filter]"
                      style={{ color: 'var(--sea)' }}
                    >
                      Verify <Outgoing />
                    </a>
                  </div>
                </motion.li>
              ))}
            </ul>
            <Link
              href="/certifications"
              className="mt-4 font-code text-xs text-slate-400 hover:text-neon-cyan transition-colors min-h-[44px] inline-flex items-center"
            >
              {`All ${credentialTotal} credentials →`}
            </Link>
          </section>

          {/* ── Work with me ── */}
          <section aria-labelledby="contact-heading" className="pt-10 border-t border-white/5">
            <SectionHeading
              id="contact-heading"
              label={'// get in touch'}
              title="Where I’d like to go next"
            />
            <ul className="list-none m-0 p-0 grid gap-3 sm:grid-cols-2 mb-6">
              {opportunities.map((opportunity, index) => (
                <motion.li
                  key={opportunity.id}
                  {...fadeUp({ delay: Math.min(index, 4) * 0.04 })}
                  className="surface-card p-4"
                >
                  <p className="text-sm font-medium text-slate-100 m-0 mb-1">{opportunity.label}</p>
                  <p className="text-xs text-slate-400 leading-relaxed m-0">{opportunity.detail}</p>
                </motion.li>
              ))}
            </ul>

            <motion.div {...fadeUp()} className="flex flex-wrap items-center gap-3">
              <Link
                href="/contact"
                className="px-5 py-3 min-h-[44px] inline-flex items-center bg-neon-cyan text-midnight font-semibold rounded-lg text-sm hover:bg-neon-green transition-colors"
              >
                Start a conversation
              </Link>
              <a
                href={`mailto:${profile.email}`}
                className="px-5 py-3 min-h-[44px] inline-flex items-center rounded-lg border border-white/12 text-slate-300 hover:text-white hover:border-white/28 transition-colors text-sm font-code"
              >
                {profile.email}
              </a>
              {socials.map((social) => (
                <a
                  key={social.key}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-3 min-h-[44px] inline-flex items-center rounded-lg border border-white/10 text-slate-400 hover:text-white hover:border-white/25 transition-colors text-sm font-code"
                >
                  {social.label}
                </a>
              ))}
            </motion.div>
          </section>
        </main>
        <Footer />
      </div>
    </>
  );
}
