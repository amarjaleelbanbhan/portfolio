import Outgoing from '@/components/journey/Outgoing';
import Link from 'next/link';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { getAllCredentials, getCredentialsByIssuer } from '@/lib/content';

const records = getAllCredentials();
const issuers = getCredentialsByIssuer();

export default function Certifications() {
  return (
    <div>
      <Seo
        title="Credentials — Amar Jaleel"
        path="/certifications"
        description="Training in cybersecurity, analytics, AI and Python, with links to verify each record with its issuer."
      />
      <Navbar />
      <main id="main-content" tabIndex={-1} className="section-container">
        <div className="bookmarks">
          <Link href="/about#credentials-heading">← About me</Link>
          <Link href="/skills">Explore my skills</Link>
        </div>
        <h1 className="big-title">Credentials</h1>
        <p className="intro">
          {issuers.map((g) => g.count + ' from ' + g.issuer).join(' and ')}. Each link takes you to the
          issuer’s record.
        </p>
        <ol className="notes">
          {records.map((c) => (
            <li key={c.id}>
              <h2 className="text-2xl">{c.title}</h2>
              <p className="text-slate-400 leading-relaxed">{c.description}</p>
              <p className="text-slate-400 font-code text-sm">
                {c.issuer} · {c.issuedAt}
              </p>
              <a
                className="note-link w-fit"
                aria-label={'Verify ' + c.title + ' with ' + c.issuer}
                href={c.credentialUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Verify <Outgoing />
              </a>
            </li>
          ))}
        </ol>
      </main>
      <Footer />
    </div>
  );
}
