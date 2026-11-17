import { lookup } from 'node:dns/promises';
import { isIP } from 'node:net';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Link preview for the hover cards on external links in articles: GET /api/link-preview?url=https://…
 * Fetches the page server-side and returns { title, description, image, siteName, favicon, url }.
 * Because it fetches arbitrary addresses for the public, it refuses anything that resolves to a private / loopback /
 * link-local address (re-checked on every redirect), limits time and size, and rate-limits per visitor.
 */
export const dynamic = 'force-dynamic';

type Preview = { url: string; title: string; description: string; image: string; siteName: string; favicon: string };
const TTL = 6 * 3600_000, MAX_CACHE = 500, MAX_BYTES = 512 * 1024, TIMEOUT = 10_000, MISS_TTL = 10 * 60_000, MAX_REDIRECTS = 3;
const cache = new Map<string, { at: number; v: Preview | null }>();
const hits = new Map<string, { at: number; n: number }>();

function privateAddress(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split('.').map(Number);
    return a === 0 || a === 10 || a === 127 || (a === 100 && b >= 64 && b <= 127) || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 192 && b === 0) || (a === 198 && (b === 18 || b === 19)) || a >= 224;
  }
  const v = ip.toLowerCase();
  if (v.startsWith('::ffff:')) return privateAddress(v.slice(7));
  return v === '::' || v === '::1' || v.startsWith('fc') || v.startsWith('fd') || v.startsWith('fe8') || v.startsWith('fe9') || v.startsWith('fea') || v.startsWith('feb') || v.startsWith('ff');
}

async function assertPublic(u: URL) {
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) throw new Error('bad url');
  if (u.port && u.port !== '80' && u.port !== '443') throw new Error('bad port');
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (host === 'localhost' || host.endsWith('.localhost') || host.endsWith('.local') || host.endsWith('.internal')) throw new Error('private');
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addrs.length || addrs.some((a) => privateAddress(a.address))) throw new Error('private');
}

const decode = (s: string) => s.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/\s+/g, ' ').trim();
function meta(html: string, ...names: string[]) {
  for (const n of names) {
    const re1 = new RegExp(`<meta[^>]+(?:property|name)=["']${n}["'][^>]*?content=["']([^"']*)["']`, 'i');
    const re2 = new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]*?(?:property|name)=["']${n}["']`, 'i');
    const m = html.match(re1) ?? html.match(re2);
    if (m?.[1]) return decode(m[1]);
  }
  return '';
}
const absolute = (v: string, base: string) => { if (!v) return ''; try { const u = new URL(v, base); return /^https?:$/.test(u.protocol) ? u.toString() : ''; } catch { return ''; } };

async function readLimited(res: Response) {
  const reader = res.body?.getReader();
  if (!reader) return '';
  const chunks: Uint8Array[] = []; let total = 0;
  while (total < MAX_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value); total += value.length;
  }
  reader.cancel().catch(() => {});
  return new TextDecoder('utf-8', { fatal: false }).decode(Buffer.concat(chunks));
}

async function build(start: string): Promise<Preview | null> {
  let url = new URL(start);
  for (let i = 0; i <= MAX_REDIRECTS; i++) {
    await assertPublic(url);
    const res = await fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(TIMEOUT), headers: { 'user-agent': 'Mozilla/5.0 (compatible; WACREN-LinkPreview/1.0; +https://wacren.net)', accept: 'text/html,application/xhtml+xml' } });
    if (res.status >= 300 && res.status < 400 && res.headers.get('location')) { url = new URL(res.headers.get('location')!, url); continue; }
    if (!res.ok || !/text\/html|application\/xhtml/i.test(res.headers.get('content-type') ?? '')) return null;
    const html = (await readLimited(res)).slice(0, MAX_BYTES);
    const head = html.slice(0, html.search(/<\/head>/i) > 0 ? html.search(/<\/head>/i) : undefined);
    const title = meta(head, 'og:title', 'twitter:title') || decode(head.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? '');
    const description = meta(head, 'og:description', 'twitter:description', 'description');
    if (!title && !description) return null;
    const icon = head.match(/<link[^>]+rel=["'](?:shortcut )?icon["'][^>]*?href=["']([^"']+)["']/i)?.[1] ?? head.match(/<link[^>]+href=["']([^"']+)["'][^>]*?rel=["'](?:shortcut )?icon["']/i)?.[1] ?? '/favicon.ico';
    return {
      url: url.toString(), title: title.slice(0, 160), description: description.slice(0, 280),
      image: absolute(meta(head, 'og:image', 'twitter:image'), url.toString()), siteName: meta(head, 'og:site_name') || url.hostname.replace(/^www\./, ''),
      favicon: absolute(icon, url.toString()),
    };
  }
  return null;
}

export async function GET(req: NextRequest) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'local';
  const now = Date.now(), h = hits.get(ip);
  if (h && now - h.at < 60_000) { if (++h.n > 40) return NextResponse.json({ message: 'Too many requests' }, { status: 429 }); } else hits.set(ip, { at: now, n: 1 });
  if (hits.size > 5000) hits.clear();

  const raw = req.nextUrl.searchParams.get('url') ?? '';
  if (raw.length > 2000) return NextResponse.json({ message: 'Bad url' }, { status: 400 });
  let u: URL;
  try { u = new URL(raw); await assertPublic(u); } catch { return NextResponse.json({ message: 'Bad url' }, { status: 400 }); }

  const key = u.toString(), hit = cache.get(key);
  if (hit && now - hit.at < (hit.v ? TTL : MISS_TTL)) return hit.v ? NextResponse.json(hit.v, { headers: { 'cache-control': 'public, max-age=3600' } }) : NextResponse.json({ message: 'No preview' }, { status: 404 });
  let v: Preview | null = null;
  try { v = await build(key); } catch { v = null; }
  if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value as string);
  cache.set(key, { at: now, v });
  return v ? NextResponse.json(v, { headers: { 'cache-control': 'public, max-age=3600' } }) : NextResponse.json({ message: 'No preview' }, { status: 404 });
}
