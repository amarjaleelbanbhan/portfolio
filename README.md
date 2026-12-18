# amarjaleel.me

Personal portfolio and client-enquiry site for Amar Jaleel.

The production domain is [amarjaleel.me](https://amarjaleel.me). Vercel builds the full application for branch previews.

## Run the full project

Use Node.js 24 and the supplied lockfile. In this directory, run the following commands.

```bash
npm ci
npm run dev
```

Open [localhost](http://localhost:3000). For a production check use `npm run build` followed by `npm start`. The build uses Next.js Pages Router, React 19, TypeScript content, Tailwind, Framer Motion, Three.js, React Three Fiber and Matter.js.

## Configuration

Use `.env.example` for the available settings. The original Supabase configuration includes the existing project’s public defaults. Set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` to an isolated test project before submitting forms during development. Set `GEMINI_API_KEY` on the server to use the conversational assistant. Keep any private keys out of client variables and version control. No private environment files are included.

The [audit and review notes](docs/portfolio-2026/eight-chapters.md) cover the chapter structure, fallback behaviour and checks.

## Scripts

| Script | What it does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run test:journey` | Local tests including mocked form and assistant requests |
| `npm run lint` | ESLint, zero warnings tolerated |
| `npm run validate:content` | Content integrity checks (see below) |
| `npm run assets` | Regenerate derived images from `assets/` |

On pull requests, CI runs content validation, including the journey tests, followed by lint and build.

## Content

Canonical records live in `content/` as typed TypeScript. The chapter introductions and controls live with their views. The records flow through a selector layer.

```
content/*.ts  →  lib/content  →  UI
```

**Components never import `content/` directly.** They import `@/lib/content`,
which is the only content entry point. That boundary exists so the static files
can later be swapped for a CMS without rewriting the UI.

| File | Holds |
|---|---|
| `content/profile.ts` | Name, title, positioning, contact, social links |
| `content/projects.ts` | Project registry (slug, tier, status, links, proof) |
| `content/research.ts` | Research entries, modelled separately from products |
| `content/open-source.ts` | Verified upstream contributions |
| `content/skills.ts` | Technologies and the work that evidences them |
| `content/credentials.ts` | Certifications with verification URLs |
| `content/education.ts` | Education history |
| `content/types.ts` | The model contract for all of the above |

Full architecture: [`docs/portfolio-2026/content-architecture.md`](docs/portfolio-2026/content-architecture.md).

### Editing content

Edit the relevant file in `content/`, then:

```bash
npm run validate:content
```

Validation fails the build on integrity problems — duplicate slugs, invalid
statuses, a skill pointing at a project that does not exist, a private
repository carrying a URL that would render a broken link, unverified proof, and
similar. It exists because the site previously carried claims that had quietly
drifted from reality.

Two rules the model enforces rather than trusts:

- **Slugs are identity.** Display titles can change freely; slugs must not.
  Project card visuals are keyed by slug for this reason.
- **Nothing published is unverified.** Every `proof` entry records the primary
  source it was checked against and the date it was checked.

## Routes

| Route | Purpose |
|---|---|
| `/` | Opening scene, orbit map and project diagrams |
| `/work`, `/work/[slug]` | Two learning samples, project index and nine case studies |
| `/research` | Correction, study records and interactive table |
| `/open-source` | Pull request timeline, repositories and filters |
| `/about`, `/resume` | Background, decisions, education and printable résumé |
| `/projects` | Project registry grouped by tier, plus upstream contributions |
| `/skills` | Technologies with the work that evidences them |
| `/certifications` | Credentials with verification links |
| `/contact` | Contact |
| `/hire`, `/studio`, `/studio/request` | Client enquiry funnel (Amar Digital Systems) |
| `/studio/admin` | Private lead dashboard |
| `/api/studio-lead`, `/api/contact` | Enquiry endpoints |
| `/api/portfolio-chat` | Portfolio assistant |

The public chapters share the route order in `lib/journey.js`. Studio switches to a daylight workspace. Administration uses its own layout.

## Documentation

- [`docs/portfolio-2026/`](docs/portfolio-2026/) — current-state audit, content
  audit, content architecture, Codex salvage audit, Supabase security review
- [`docs/archive/`](docs/archive/) — superseded documents, kept for the record
- `PORTFOLIO_2026_IMPLEMENTATION.md` — the phased upgrade plan and its status

## License

MIT — see [LICENSE](LICENSE).
