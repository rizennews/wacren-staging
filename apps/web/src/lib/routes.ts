import type { Entry } from './api';
import { lp, type Locale } from './i18n';

/** Public URL path (without locale) of each content type. These keep the old wacren.net URL shapes. */
export const ROUTE: Record<string, (e: { slug?: string; path?: string }) => string> = {
  news: (e) => `/news/${e.slug}`,
  events: (e) => `/event/${e.slug}`,
  newsletters: (e) => `/newsletter/${e.slug}`,
  jobs: (e) => `/about-us/careers/${e.slug}`,
  members: (e) => `/member/${e.slug}`,
  team: (e) => `/team_member/${e.slug}`,
  directors: (e) => `/directors/${e.slug}`,
  projects: (e) => `/projects/${e.slug}`,
  programmes: (e) => `/programmes/${e.slug}`,
  resources: (e) => `/resource/${e.slug}`,
  videos: (e) => `/video/${e.slug}`,
  pages: (e) => `/${e.path}`,
};

export const hrefFor = (resource: keyof typeof ROUTE | string, locale: Locale, e: { slug?: string; path?: string }) => lp(locale, ROUTE[resource](e));

/** Search API type -> route */
export const SEARCH_TYPE_ROUTE: Record<string, string> = {
  news: 'news', events: 'events', projects: 'projects', programmes: 'programmes', resources: 'resources',
  jobs: 'jobs', videos: 'videos', newsletters: 'newsletters', pages: 'pages',
};

export const imageOf = (e: Entry) => e.coverImage ?? e.photo ?? e.logo ?? e.thumbnail ?? e.heroImage ?? null;

/** Extract a YouTube/Vimeo embed URL from a watch/share URL, or null */
export function embedUrl(url?: string | null): string | null {
  if (!url) return null;
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\./, '');
    if (host === 'youtu.be') return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
    if (host.endsWith('youtube.com')) {
      const id = u.searchParams.get('v') ?? (u.pathname.startsWith('/embed/') ? u.pathname.split('/')[2] : null);
      return id ? `https://www.youtube-nocookie.com/embed/${id}` : null;
    }
    if (host === 'vimeo.com') return `https://player.vimeo.com/video/${u.pathname.split('/').filter(Boolean)[0]}`;
  } catch { /* not a URL */ }
  return null;
}
