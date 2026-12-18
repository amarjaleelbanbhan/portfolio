import { GitHubStrip } from '@/components/open-source/GitHubActivity';
import Link from 'next/link';
import Seo from '@/components/Seo';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Hero from '@/components/Hero';
import EngineeringStory from '@/components/story/EngineeringStory';
import { getProfile, getMergedContributionCount, getAllCredentials } from '@/lib/content';

const profile = getProfile();

export default function Home() {
  return (
    <div>
      <Seo
        title="Amar Jaleel | Software Engineer, Applied AI"
        description="Software engineer in Pakistan. Explore my field reporting software, developer tools, AI research and experiments with offline communication."
        path="/"
        type="profile"
      />
      <Navbar />
      <main id="main-content" tabIndex={-1}>
        <Hero />
        <EngineeringStory />
        <section className="wrap bioline" aria-labelledby="bio-heading">
          <div>
            <p className="eyeline">From Pakistan</p>
            <h2 id="bio-heading">I learn by building.</h2>
            <p>
              While studying computer science at {profile.university}, I’ve turned graph theory, compilers and deep learning into
              tools you can play with. Change one vertex on a graph. Follow an expression through a parser.
              Watch one weight change a neuron’s output.
            </p>
            <p>I’d like to take that way of working into an engineering team or a research collaboration.</p>
            <div className="bookmarks">
              <Link href="/about">My background</Link>
              <Link href="/resume">Résumé</Link>
              <a href={'mailto:' + profile.email}>Email me</a>
            </div>
          </div>
          <nav aria-label="Background">
            <Link href="/skills">
              Technical skills <span>Tools and projects</span>
            </Link>
            <Link href="/open-source">
              Open source <span>{getMergedContributionCount()} merged changes</span>
            </Link>
            <Link href="/certifications">
              Credentials <span>{getAllCredentials().length} records</span>
            </Link>
            <GitHubStrip />
            <a href={profile.social.github}>
              GitHub <span>@amarjaleelbanbhan</span>
            </a>
          </nav>
        </section>
      </main>
      <Footer />
    </div>
  );
}
