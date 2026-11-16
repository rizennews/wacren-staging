import type { MetadataRoute } from 'next';
import { apiGet, SITE_URL, type Entry, type List } from '@/lib/api';
import { LOCALES, lp } from '@/lib/i18n';
import { ROUTE } from '@/lib/routes';

export const dynamic = 'force-dynamic';

const STATIC = ['', '/media-centre', '/media-centre/news', '/media-centre/events', '/media-centre/videos', '/media-centre/photos', '/media-centre/resources', '/newsletters',
  '/community/members', '/community/partners', '/about-us/secretariat', '/about-us/careers', '/governance', '/projects', '/programmes', '/contact'];

async function all(resource: string, locale: string): Promise<Entry[]> {
  const out: Entry[] = [];
  for (let page = 1; page <= 50; page++) {
    const r = await apiGet<List>(`/${resource}?locale=${locale}&limit=100&page=${page}&fallback=false`, [resource], 300).catch(() => null);
    if (!r) break;
    out.push(...r.data);
    if (page >= r.meta.totalPages) break;
  }
  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [];
  for (const loc of LOCALES) {
    for (const p of STATIC) entries.push({ url: `${SITE_URL}${lp(loc, p)}`, changeFrequency: 'weekly' });
    for (const resource of Object.keys(ROUTE)) {
      for (const e of await all(resource, loc)) {
        entries.push({ url: `${SITE_URL}${lp(loc, ROUTE[resource](e))}`, lastModified: e.publishedAt ?? undefined });
      }
    }
  }
  return entries;
}
