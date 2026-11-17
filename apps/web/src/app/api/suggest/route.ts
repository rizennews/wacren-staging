import { NextRequest, NextResponse } from 'next/server';
import { search } from '@/lib/api';
import { isLocale, type Locale } from '@/lib/i18n';
import { hrefFor, SEARCH_TYPE_ROUTE } from '@/lib/routes';

/** Type-ahead suggestions for the header search: GET /api/suggest?q=…&locale=en → { results: [{ title, type, href }] } */
export const dynamic = 'force-dynamic';

const hits = new Map<string, { at: number; n: number }>();

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now(), h = hits.get(ip);
  if (h && now - h.at < 60_000) { if (++h.n > 120) return NextResponse.json({ results: [] }, { status: 429 }); } else hits.set(ip, { at: now, n: 1 });
  if (hits.size > 5000) hits.clear();

  const q = (req.nextUrl.searchParams.get('q') ?? '').trim().slice(0, 80);
  const raw = req.nextUrl.searchParams.get('locale') ?? 'en';
  const locale: Locale = isLocale(raw) ? raw : 'en';
  if (q.length < 2) return NextResponse.json({ results: [] });
  const only = (req.nextUrl.searchParams.get('types') ?? '').split(',').filter(Boolean);
  const res = await search(q, locale).catch(() => null);
  const results = (res?.results ?? []).filter((r) => !only.length || only.includes(r.type)).slice(0, 7).map((r) => ({ title: r.title, type: r.type, href: hrefFor(SEARCH_TYPE_ROUTE[r.type] ?? 'pages', locale, r) }));
  return NextResponse.json({ results }, { headers: { 'cache-control': 'private, max-age=30' } });
}
