import { apiGet } from './api';
import { lp, type Locale } from './i18n';

interface Redirect { from: string; to: string; status: number }
const norm = (p: string) => (p.length > 1 ? p.replace(/\/+$/, '') : p);

/** Looks a path (including the /<locale> prefix) up in the CMS redirect table. */
export async function findRedirect(pathname: string, locale: Locale): Promise<{ to: string; permanent: boolean } | null> {
  const r = await apiGet<{ data: Redirect[] }>('/redirects?limit=5000', ['redirects'], 300);
  if (!r) return null;
  const map = new Map(r.data.map((x) => [norm(x.from), x]));
  const hit = map.get(norm(pathname)) ?? map.get(norm(pathname.replace(/^\/(fr|pt)(?=\/|$)/, '/en')));
  if (!hit) return null;
  // redirect targets are written for /en; keep the visitor's language
  const to = hit.to.startsWith('/en/') || hit.to === '/en' ? lp(locale, hit.to.slice(3) || '/') : hit.to;
  return { to, permanent: hit.status === 301 || hit.status === 308 };
}
