import Outgoing from '@/components/journey/Outgoing';
import { useState } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Chapter } from '@/components/journey/Chapter';
import Link from 'next/link';
import Seo from '@/components/Seo';
import styles from '@/styles/Studio.module.css';

const services = [
  {
    number: '01',
    request: 'new_website',
    title: 'Build or improve your website',
    body: 'For businesses that need a clearer, faster, more trustworthy website that gives visitors an obvious next step.',
    useWhen: 'Your site looks dated, is hard to use on mobile, or does not explain the offer clearly.',
    result: 'A cleaner website or landing page built around calls, bookings, forms, or sales.',
    items: ['Business websites', 'Landing pages', 'Responsive rebuilds'],
  },
  {
    number: '02',
    request: 'website_fix',
    title: 'Fix what is broken or slow',
    body: 'Repair the parts of an existing site that create friction without forcing you into a complete rebuild.',
    useWhen:
      'Forms fail, pages load poorly, layouts break, or customers keep hitting the same technical problem.',
    result: 'A tested fix with the broken path working again and clear hand-off notes.',
    items: ['Bug fixes', 'Performance', 'Maintenance'],
  },
  {
    number: '03',
    request: 'chatbot',
    title: 'Capture and qualify more inquiries',
    body: 'Add a simple website assistant or lead flow that answers common questions and collects the right context.',
    useWhen:
      'Visitors leave without enough information, ask the same questions repeatedly, or inquiries arrive with missing details.',
    result: 'A clearer inquiry path that gathers useful lead information before you reply.',
    items: ['FAQ assistants', 'Lead qualification', 'Appointment capture'],
  },
  {
    number: '04',
    request: 'automation',
    title: 'Automate repetitive follow-up',
    body: 'Connect forms, email, CRM steps, reminders, and spreadsheets so routine admin happens automatically.',
    useWhen:
      'Your team copies data between tools, forgets follow-ups, or repeats the same admin work every day.',
    result: 'A documented workflow that reduces manual steps and keeps the next action moving.',
    items: ['Lead follow-up', 'CRM workflows', 'Admin automation'],
  },
];

const concepts = [
  {
    label: 'Demo solution · Local clinic',
    title: 'Appointment-first website redesign',
    body: 'The first screen offers a direct way to request a visit. A patient on a phone can find it without opening a menu.',
    tags: ['UX', 'Responsive', 'Lead capture'],
    visual: 'clinic',
  },
  {
    label: 'Demo solution · Contractor',
    title: 'Inquiry-to-follow-up automation',
    body: 'An enquiry arrives. The customer gets a reply, the job details go into one place, and the contractor gets a follow-up task.',
    tags: ['Automation', 'Email', 'CRM-ready'],
    visual: 'workflow',
  },
  {
    label: 'Demo solution · B2B software',
    title: 'Website assistant for better-qualified leads',
    body: 'A visitor asks about an integration. A follow-up question narrows the request before it reaches the team.',
    tags: ['AI assistant', 'FAQ', 'Lead routing'],
    visual: 'chat',
  },
];

const process = [
  [
    '01',
    'You show the problem',
    'Send the website, workflow, or repeated task and explain what is going wrong. No technical brief required.',
  ],
  [
    '02',
    'I diagnose the smallest useful fix',
    'I review the current setup, ask only the questions that matter, and define a clear scope and finish line.',
  ],
  [
    '03',
    'You approve scope and price',
    'You know what will be changed, what is included, and what the project costs before implementation starts.',
  ],
  [
    '04',
    'I build, test, and hand it over',
    'The fix is implemented, checked, and delivered with the notes or instructions you need to keep using it.',
  ],
];

const faqs = [
  [
    'Do I need to know which service I need?',
    'No. Start with the business problem. I can map it to the smallest sensible technical fix.',
  ],
  [
    'Can you work with my existing website or tools?',
    'Usually, yes. The first step is to inspect what you already have before suggesting a rebuild or new software.',
  ],
  [
    'Will I need to buy expensive software?',
    'Not by default. I prefer your existing stack or practical free/low-cost tools when they can do the job reliably.',
  ],
  [
    'What happens after I submit the form?',
    'I review the site or workflow, reply with the first useful observations, then ask any questions needed to scope the work.',
  ],
];

function WorkVisual({ type }) {
  if (type === 'clinic') {
    return (
      <div className={`${styles.workVisual} ${styles.clinicVisual}`} aria-hidden="true">
        <div className={styles.browserMock}>
          <div className={styles.browserTop}>
            <i />
            <i />
            <i />
          </div>
          <div className={styles.browserBody}>
            <span className={styles.mockKicker}>Same-day appointments</span>
            <strong>Care that starts with a clear next step.</strong>
            <p>Book a visit without searching through five pages.</p>
            <span className={styles.mockButton}>Request appointment</span>
          </div>
        </div>
      </div>
    );
  }

  if (type === 'workflow') {
    return (
      <div className={`${styles.workVisual} ${styles.workflowVisual}`} aria-hidden="true">
        <div className={styles.workflowStack}>
          <div>
            <span>01</span>
            <b>New website inquiry</b>
            <small>Contact details captured</small>
          </div>
          <em>↓</em>
          <div>
            <span>02</span>
            <b>Lead details organized</b>
            <small>Job type + location added</small>
          </div>
          <em>↓</em>
          <div>
            <span>03</span>
            <b>Follow-up task created</b>
            <small>Owner has the next action</small>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.workVisual} ${styles.chatVisual}`} aria-hidden="true">
      <div className={styles.chatWindow}>
        <div className={styles.chatTop}>
          <span className={styles.liveDot} /> Website assistant
        </div>
        <div className={`${styles.bubble} ${styles.bubbleUser}`}>Does this work with HubSpot?</div>
        <div className={`${styles.bubble} ${styles.bubbleBot}`}>
          Yes. Which part do you want to automate first — lead capture, routing, or follow-up?
        </div>
        <div className={`${styles.bubble} ${styles.bubbleUser}`}>Follow-up.</div>
      </div>
    </div>
  );
}

export default function Studio() {
  const [active, select] = useState(0);
  const [example, setExample] = useState(0);
  const current = services[active];
  const shown = concepts[example];
  return (
    <>
      <Seo
        title="Amar Digital Systems · Websites and automation"
        path="/studio"
        description="Work with Amar Jaleel on a website, a repair or a workflow that connects the tools your team already uses."
      />
      <Navbar />
      <main id="main-content" className="studio-desk" tabIndex={-1}>
        <div className="wrap">
          <header className="studio-head">
            <Chapter number={7} />
            <nav aria-label="Studio sections">
              <a href="#services">Services</a>
              <a href="#work">Examples</a>
              <a href="#process">Process</a>
              <a href="#questions">FAQ</a>
            </nav>
          </header>
          <section className="studio-cover">
            <div>
              <p className="eyeline">Amar Digital Systems</p>
              <h1 className="big-title">
                Where does the work <em>get stuck?</em>
              </h1>
              <p>
                A customer can’t book on their phone. An enquiry lands in an inbox and stays there. Show me
                the step that’s getting in the way. I’ll trace it with you.
              </p>
              <Link className="night-button solid" href={'/studio/request?service=' + current.request}>
                Request a project review{' '}
                <span aria-hidden="true">
                  <Outgoing />
                </span>
              </Link>
            </div>
            <section aria-label="Choose a service" id="services">
              {services.map(({ number, title }, i) => (
                <button key={number} onClick={() => select(i)} aria-pressed={i === active}>
                  <span>{number}</span>
                  {title}
                  <span aria-hidden="true">
                    <Outgoing down={active === i} />
                  </span>
                </button>
              ))}
              <div className="service-brief" aria-live="polite">
                <p className="eyeline">What’s happening</p>
                <p>{current.useWhen}</p>
                <p className="eyeline">What I’ll deliver</p>
                <p>{current.result}</p>
                <Link className="brief-link" href={'/studio/request?service=' + current.request}>
                  Start with this service →
                </Link>
              </div>
            </section>
          </section>
          <section id="work" className="studio-examples">
            <div>
              <p className="eyeline">Concept studies</p>
              <div className="project-tabs" role="group" aria-label="Choose a concept">
                {concepts.map(({ label }, i) => (
                  <button key={label} aria-pressed={i === example} onClick={() => setExample(i)}>
                    {label.split(' · ')[1]}
                  </button>
                ))}
              </div>
              <div key={shown.title} aria-live="polite">
                <h2>{shown.title}</h2>
                <p>{shown.body}</p>
              </div>
            </div>
            <div className="concept-drawing" key={shown.visual}>
              <WorkVisual type={shown.visual} />
            </div>
          </section>
          <section id="process" className="studio-how">
            <h2>
              From first look
              <br />
              to handover.
            </h2>
            <ol>
              {process.map(([n, title, desc]) => (
                <li key={n}>
                  <span>{n}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </section>
          <section id="questions" className="studio-how">
            <div>
              <h2>Before we start</h2>
              <p>Amar Digital Systems is my independent practice. You’ll work directly with me.</p>
            </div>
            <div>
              {faqs.map(([q, a]) => (
                <details key={q}>
                  <summary>{q}</summary>
                  <p>{a}</p>
                </details>
              ))}
              <Link href={'/studio/request?service=' + current.request} className="night-button solid">
                Tell me about the project <Outgoing />
              </Link>
            </div>
          </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
