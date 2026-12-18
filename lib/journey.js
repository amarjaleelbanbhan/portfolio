export const chapters = [
  { href: '/', label: 'Home', accent: '#a2ecd0', intro: 'Back to the night sky' },
  { href: '/work', label: 'Work', accent: '#e7cca2', intro: 'From a field report to a working product' },
  { href: '/research', label: 'Research', accent: '#ffc480', intro: 'The result that changed my mind' },
  {
    href: '/open-source',
    label: 'Open Source',
    accent: '#a7e9ab',
    intro: 'A change someone else has to review',
  },
  { href: '/skills', label: 'Skills', accent: '#d8e3af', intro: 'The tools behind the work' },
  { href: '/about', label: 'About', accent: '#f6cb96', intro: 'How I make engineering decisions' },
  { href: '/studio', label: 'Studio', accent: '#9de1d6', intro: 'Working together on a client project' },
  { href: '/contact', label: 'Contact', accent: '#ffbc94', intro: 'Start a conversation' },
];

export function chapterFor(path) {
  if (path === '/projects' || path.startsWith('/work/')) return 1;
  if (path === '/resume' || path === '/certifications') return 5;
  return chapters.findIndex((chapter) => chapter.href === path);
}

export const countLabel = (n) => String(n).padStart(2, '0');
