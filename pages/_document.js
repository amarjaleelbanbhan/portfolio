import { Html, Head, Main, NextScript } from 'next/document';
import { SITE_URL } from '@/lib/site';
import { getSocialLinks } from '@/lib/content';

/**
 * Site-wide invariants only. Anything that varies per page — title,
 * description, canonical, robots, Open Graph — lives in <Seo /> so pages never
 * emit duplicate or conflicting tags.
 */
export default function Document() {
  return (
    <Html lang="en">
      <Head>
        <meta charSet="utf-8" />
        <meta name="theme-color" content="#0a0b09" />
        <meta name="author" content="Amar Jaleel" />

        {/* Favicon */}
        <link rel="icon" href="/favicon.svg" type="image/svg+xml" />
        <link rel="icon" href="/favicon.ico" sizes="32x32" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        <link rel="manifest" href="/site.webmanifest" />

        <link
          rel="preload"
          href="/scenes/space-grotesk.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link rel="preload" href="/scenes/inter.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />

        {/* JSON-LD structured data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              name: 'Amar Jaleel',
              url: SITE_URL,
              jobTitle: 'Software Engineer',
              description: 'Software engineer building product, AI, security, and systems software.',
              affiliation: { '@type': 'CollegeOrUniversity', name: 'Sukkur IBA University' },
              sameAs: getSocialLinks().map((link) => link.url),
            }),
          }}
        />
      </Head>
      <body className="bg-midnight text-white antialiased">
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
