import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';
import { pathsFor } from '@/lib/warm';

// Pages are served stale-while-revalidate: the first visit after a change would still show the old page and only trigger the rebuild.
// So once changes stop arriving, rebuild the pages that changed (twice: the second pass picks up the fresh data) and the next real
// visitor sees them. A burst of saves (bulk edits, imports) collapses into one warm-up; very large bursts only refresh the shared pages and the first items.
const pending = new Set<string>();
let warmTimer: ReturnType<typeof setTimeout> | undefined;
let warming = false;
const MAX_PATHS = 40;
function warm(origin: string, paths: { shared: string[]; own: string[] }) {
  paths.shared.forEach((p) => pending.add(p)); // shared pages always count
  for (const p of paths.own) if (pending.size < MAX_PATHS) pending.add(p); // individual items only while the batch is small
  clearTimeout(warmTimer);
  warmTimer = setTimeout(async function run() {
    if (warming) { warmTimer = setTimeout(run, 700); return; } // a warm-up is running: try again once it is done
    const batch = [...pending].sort((a, b) => a.split('/').length - b.split('/').length); // home and lists first
    pending.clear();
    warming = true;
    try {
      for (const wait of [0, 1500]) {
        await new Promise((r) => setTimeout(r, wait));
        for (const p of batch) await fetch(`${origin}${p}`, { headers: { 'x-revalidate-warm': '1' }, cache: 'no-store', signal: AbortSignal.timeout(20_000) }).catch(() => null);
      }
    } finally { warming = false; }
  }, 700);
}

// Called by the WACREN API after content changes: POST { tag: "news", secret: "…" }
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const given = String(b?.secret ?? '');
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  const tag = String(b?.tag ?? '');
  if (!/^[a-z-]{2,40}$/.test(tag)) return NextResponse.json({ message: 'Bad tag' }, { status: 400 });
  revalidateTag(tag, { expire: 0 });
  warm(req.nextUrl.origin, pathsFor(tag, { locale: String(b?.locale ?? ''), slug: String(b?.slug ?? ''), path: String(b?.path ?? '') }));
  return NextResponse.json({ revalidated: tag });
}
