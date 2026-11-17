import { LOCALES } from './i18n';

/** What changed, as reported by the API: the content tag plus (when known) the item's language, slug or page path. */
export type ChangeHint = { locale?: string; slug?: string; path?: string };

const SAFE_SLUG = (v: string) => /^[A-Za-z0-9_\-.%]{1,200}$/.test(v) && !v.includes('..');
const SAFE_PATH = (v: string) => /^[A-Za-z0-9_\-.%/]{1,300}$/.test(v) && !v.includes('..') && !v.includes('//') && !v.startsWith('/');
const all = (suffix = '') => LOCALES.map((l) => `/${l}${suffix}`);

// Pages that show a kind of content, besides the item's own page: the home page sections and the index/list pages.
const LISTS: Record<string, string[]> = {
  news: ['', '/media-centre/news'],
  events: ['', '/media-centre/events'],
  videos: ['', '/media-centre/videos'],
  newsletters: ['/newsletters'],
  resources: ['/media-centre/resources'],
  jobs: ['/about-us/careers'],
  members: ['', '/community/members', '/community/partners'],
  team: ['/about-us/secretariat'],
  directors: ['/directors', '/governance'],
  projects: ['', '/projects'],
  programmes: ['', '/programmes'],
  'hero-slides': [''], settings: [''], tags: [''], 'resource-categories': ['/media-centre/resources'],
};
// Where an item's own page lives (matches lib/routes.ts)
const DETAIL: Record<string, (slug: string) => string> = {
  news: (s) => `/news/${s}`, events: (s) => `/event/${s}`, newsletters: (s) => `/newsletter/${s}`, jobs: (s) => `/about-us/careers/${s}`,
  members: (s) => `/member/${s}`, team: (s) => `/team_member/${s}`, directors: (s) => `/directors/${s}`, projects: (s) => `/projects/${s}`,
  programmes: (s) => `/programmes/${s}`, resources: (s) => `/resource/${s}`, videos: (s) => `/video/${s}`,
};

/**
 * URL paths (with language) worth rebuilding right now for a change to `tag`: `shared` pages (home and lists, always worth it) and the
 * changed item's `own` pages. Unknown tags just refresh the home pages.
 */
export function pathsFor(tag: string, hint: ChangeHint = {}): { shared: string[]; own: string[] } {
  const shared = new Set<string>(), own = new Set<string>();
  for (const s of LISTS[tag] ?? ['']) all(s).forEach((p) => shared.add(p)); // lists also show fallback (English) items, so every language
  const locale = LOCALES.find((l) => l === hint.locale);
  if (hint.slug && SAFE_SLUG(hint.slug) && DETAIL[tag]) for (const l of locale ? [locale] : LOCALES) own.add(`/${l}${DETAIL[tag](hint.slug)}`);
  if (tag === 'pages' && hint.path && SAFE_PATH(hint.path)) {
    const top = hint.path.split('/')[0];
    for (const l of locale ? [locale] : LOCALES) { own.add(`/${l}/${hint.path}`); shared.add(`/${l}/${top}`); } // the page and its section's index
    if (top === 'services') all('').forEach((p) => shared.add(p)); // the home page shows the service panels
  }
  return { shared: [...shared], own: [...own] };
}
