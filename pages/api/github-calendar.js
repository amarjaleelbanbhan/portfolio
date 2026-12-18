import { readCalendar } from '@/lib/githubCalendar';

// Request the public view as a signed-out reader. No repo access or token.
const source = 'https://github.com/users/amarjaleelbanbhan/contributions';
export default async function calendar(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Only GET is supported.' });
  }
  try {
    const response = await fetch(source, {
      headers: { Accept: 'text/html', 'Accept-Language': 'en', 'User-Agent': 'amarjaleel.me portfolio' },
      signal: AbortSignal.timeout(5200),
    });
    if (!response.ok) throw new Error('Profile unavailable');
    const calendar = readCalendar(await response.text());
    res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json(calendar);
  } catch {
    res.setHeader('Cache-Control', 'public, max-age=60, s-maxage=300');
    return res.status(200).json({ unavailable: true });
  }
}
