import { list, SITE_URL } from '@/lib/api';
import { getDict, isLocale, lp } from '@/lib/i18n';
import { hrefFor } from '@/lib/routes';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET(_: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params;
  const locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);
  const r = await list('news', locale, { limit: 30 });
  const items = r.data.map((n) => {
    const url = `${SITE_URL}${hrefFor('news', locale, n)}`;
    return `<item><title>${esc(n.title)}</title><link>${url}</link><guid isPermaLink="true">${url}</guid>${n.publishedAt ? `<pubDate>${new Date(n.publishedAt).toUTCString()}</pubDate>` : ''}<description>${esc(n.excerpt ?? '')}</description></item>`;
  }).join('');
  const xml = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>WACREN – ${esc(d.nav.news)}</title><link>${SITE_URL}${lp(locale)}</link><description>${esc(d.footer.tagline)}</description><language>${locale}</language>${items}</channel></rss>`;
  return new Response(xml, { headers: { 'content-type': 'application/rss+xml; charset=utf-8', 'cache-control': 'public, max-age=300' } });
}
