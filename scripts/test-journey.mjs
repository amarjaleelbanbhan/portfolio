// Run with Node 22.18+ or 24+. These tests never contact external services.
import test from 'node:test';
import assert from 'node:assert/strict';
import { register } from 'node:module';
import { readFile } from 'node:fs/promises';
register('./alias-loader.mjs', import.meta.url);

const { chapters, chapterFor } = await import('@/lib/journey');
const { getCoreDomains, getStoryStages, getCaseStudyProjects, getContactCategories, getAllProjects } =
  await import('@/lib/content');
const { contactErrors } = await import('@/lib/contactErrors');
const { default: contact } = await import('@/pages/api/contact');
const { default: studio } = await import('@/pages/api/studio-lead');
const { default: chat } = await import('@/pages/api/portfolio-chat');

test('Each chapter, case study and chapter handoff has a real route', async () => {
  const sitemap = await readFile(new URL('../public/sitemap.xml', import.meta.url), 'utf8');
  assert.equal(chapters.length, 8);
  for (const [i, c] of chapters.entries()) {
    assert.equal(chapterFor(c.href), i);
    assert.ok(sitemap.includes(c.href + '</loc>'));
    await readFile(
      new URL('../pages/' + (c.href === '/' ? 'index' : c.href.slice(1)) + '.js', import.meta.url),
    );
  }
  for (const p of getCaseStudyProjects()) {
    assert.ok(sitemap.includes('/work/' + p.slug + '</loc>'));
    assert.equal(chapterFor('/work/' + p.slug), 1);
  }
  const ids = getAllProjects().map((p) => p.slug);
  assert.equal(new Set(ids).size, ids.length);
});
test('Every ring has a position, technologies, and a story', () => {
  const stages = getStoryStages();
  const domains = getCoreDomains();
  assert.equal(domains.length, 5);
  for (const d of domains) {
    assert.ok(Number.isFinite(d.angle) && d.technologies.length);
    const stage = stages.find((s) => s.domain === d.domain);
    assert.ok(stage.steps.length > 0);
    if (stage.project) assert.ok(getCaseStudyProjects().some((p) => p.slug === stage.project.slug));
  }
});

const lead = {
  name: 'Local check',
  email: 'qa@example.org',
  link: '',
  category: getContactCategories()[0].id,
  message: 'An example message for an isolated form test.',
  elapsedMs: 18000,
};
async function route(handler, body, method = 'POST') {
  const res = {
    setHeader() {},
    status(code) {
      this.code = code;
      return this;
    },
    json(payload) {
      this.payload = payload;
      return this;
    },
  };
  await handler({ body, method, headers: {} }, res);
  return res;
}

const calls = [];
globalThis.fetch = async (url, options) => {
  calls.push(JSON.parse(options.body));
  if (String(url).includes('generateContent'))
    return Response.json({ candidates: [{ content: { parts: [{ text: 'Test response' }] } }] });
  return new Response(null, { status: 201 });
};

test('Form errors identify the invalid fields before a request', async () => {
  assert.deepEqual(contactErrors(lead), {});
  const bad = { ...lead, name: '', message: 'Too brief', category: '', email: 'invalid', link: 'bad link' };
  assert.deepEqual(Object.keys(contactErrors(bad)).sort(), ['category', 'email', 'link', 'message', 'name']);
  const res = await route(contact, bad);
  assert.equal(res.code, 400);
  assert.deepEqual(Object.keys(res.payload.fields).sort(), Object.keys(contactErrors(bad)).sort());
  assert.equal(calls.length, 0);
});

test('Contact and Studio reject unsupported methods and ignore the honeypot', async () => {
  for (const handler of [contact, studio]) {
    assert.equal((await route(handler, {}, 'GET')).code, 405);
    assert.equal((await route(handler, { fax: 'filled' })).code, 201);
  }
  assert.equal(calls.length, 0);
});

test('Contact records a categorised enquiry with only allowed fields', async () => {
  const res = await route(contact, {
    ...lead,
    priority: 'test',
    status: 'changed',
    link: 'https://example.org/',
  });
  assert.equal(res.code, 201);
  const row = calls.at(-1);
  assert.equal(row.status, 'new');
  assert.equal(row.website, 'https://example.org/');
  assert.ok(row.problem.includes(lead.message));
  assert.ok(row.problem.includes(getContactCategories()[0].label));
  assert.equal('priority' in row, false);
});

test('Studio validates the brief and passes the selected service to storage', async () => {
  assert.equal((await route(studio, {})).code, 400);
  assert.equal((await route(studio, { ...lead, problem: lead.message, service: 'automation' })).code, 201);
  assert.equal(calls.at(-1).service, 'automation');
});

test('The assistant handles missing configuration and returns a provider reply', async () => {
  delete process.env.GEMINI_API_KEY;
  delete process.env.GOOGLE_API_KEY;
  const body = { messages: [{ role: 'user', text: 'What is VeriPatch?' }] };
  assert.equal((await route(chat, body)).code, 503);
  process.env.GEMINI_API_KEY = 'mock';
  const result = await route(chat, body);
  assert.equal(result.code, 200);
  assert.equal(result.payload.reply, 'Test response');
});

test('Every workflow has a labelled, unique sequence and an illustration', async () => {
  const source = await readFile(new URL('../components/story/StageDiagram.js', import.meta.url), 'utf8');
  for (const stage of getStoryStages()) {
    assert.ok(source.includes("'" + stage.id + "'"), stage.id);
    assert.ok(stage.steps.length >= 2 && stage.caveat.length);
    assert.equal(new Set(stage.steps.map((step) => step.id)).size, stage.steps.length);
    assert.ok(stage.steps.every((step) => step.label && step.detail));
  }
});

test('Scarf, satellite and orbital projection stay finite under changing wind and frame times', async () => {
  const { scarf } = await import('../components/journey/wind.js');
  const { drawProbe } = await import('../components/journey/probe.js');
  const { drawOrbit } = await import('../components/journey/atmosphere.js');
  let segments = 0;
  const ctx = new Proxy(
    {},
    {
      get:
        () =>
        (...args) => {
          assert.ok(args.every((value) => typeof value !== 'number' || Number.isFinite(value)));
          segments++;
          return { addColorStop() {} };
        },
    },
  );
  const draw = scarf();
  let t = 0;
  for (let i = 0; i < 120; i++) {
    const dt = [0, 0.016, 0.04, 0.055][i % 4];
    t += dt;
    draw(ctx, t, dt, 1.2 * Math.sin(t));
    drawProbe(ctx, 310, 70, t, Math.sin(t), Math.cos(t), t, 9);
    drawOrbit(ctx, t * 0.4, Math.cos(t) * 0.017, 50);
  }
  assert.ok(segments > 10000);
});

const { readCalendar, expandCalendar, activitySummary, dateKey, dayMs } =
  await import('@/lib/githubCalendar');
const { default: calendar } = await import('@/pages/api/github-calendar');

test('Public activity keeps leap days, tooltip counts and genuine zeros in date order', () => {
  const from = Date.UTC(2024, 0, 1);
  const cells = Array.from({ length: 365 }, (_, i) => {
    const date = dateKey(from + i * dayMs);
    const count = i === 59 ? '1,025 contributions' : i === 60 ? '1 contribution' : 'No contributions';
    const level = i === 59 ? 4 : i === 60 ? 1 : 0;
    return (
      '<td id="d-' +
      i +
      '" data-level="' +
      level +
      '" data-date="' +
      date +
      '"></td>' +
      '<tool-tip for="d-' +
      i +
      '">' +
      count +
      ' on ' +
      date +
      '</tool-tip>'
    );
  }).reverse();
  const days = expandCalendar(readCalendar(cells.join('')));
  assert.deepEqual(days[59], { date: '2024-02-29', count: 1025, level: 4 });
  assert.deepEqual(activitySummary(days), { total: 1026, active: 2, longest: 2, peak: 59 });
  assert.throws(() => readCalendar(cells.slice(1).join('')), /Incomplete/);
  assert.throws(() => readCalendar(cells.join('').replace('1,025 contributions', 'Unknown')), /Incomplete/);
});

test('An unavailable profile leaves the dated snapshot intact', async () => {
  const data = JSON.parse(
    await readFile(new URL('../content/github-calendar.json', import.meta.url), 'utf8'),
  );
  const days = expandCalendar(data);
  assert.equal(days.length, 365);
  assert.ok(
    days.every(
      ({ count, level }) =>
        Number.isInteger(count) && count >= 0 && level >= 0 && level <= 4 && (count === 0) === (level === 0),
    ),
  );
  const original = globalThis.fetch;
  try {
    let checked;
    globalThis.fetch = async (url, options) => {
      checked = { url, options };
      return new Response('unavailable', { status: 503 });
    };
    const response = await route(calendar, {}, 'GET');
    assert.equal(checked.url, 'https://github.com/users/amarjaleelbanbhan/contributions');
    assert.equal(new Headers(checked.options.headers).has('authorization'), false);
    assert.deepEqual(response.payload, { unavailable: true });
    assert.equal((await route(calendar, {}, 'POST')).code, 405);
  } finally {
    globalThis.fetch = original;
  }
});

test('Every repository marker maps to one pull request, with status and diff totals', async () => {
  const { getUpstreamRepositories, getContributionStats } = await import('@/lib/content');
  const stats = getContributionStats();
  const repos = getUpstreamRepositories();
  const records = repos.flatMap((r) => r.contributions);
  assert.equal(repos.length, stats.repositories);
  assert.equal(new Set(records.map((r) => r.url)).size, stats.total);
  assert.equal(
    repos.reduce((n, r) => n + r.mergedCount, 0),
    stats.merged,
  );
  assert.equal(
    repos.reduce((n, r) => n + r.openCount, 0),
    stats.open,
  );
  for (const record of records) {
    assert.equal(record.status === 'merged', Boolean(record.mergedAt));
    if (record.diff && record.diff.paths.length === record.diff.files) {
      for (const attr of ['additions', 'deletions'])
        assert.equal(
          record.diff.paths.reduce((sum, f) => sum + f[attr], 0),
          record.diff[attr],
          record.id,
        );
    }
  }
});
