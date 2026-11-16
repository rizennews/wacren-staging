import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { NextRequest, NextResponse } from 'next/server';

// Called by the WACREN API after content changes: POST { tag: "news", secret: "…" }
export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  const secret = process.env.REVALIDATE_SECRET ?? '';
  const given = String(b?.secret ?? '');
  const ok = secret.length > 0 && given.length === secret.length && timingSafeEqual(Buffer.from(given), Buffer.from(secret));
  if (!ok) return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  const tag = String(b?.tag ?? '');
  if (!/^[a-z-]{2,40}$/.test(tag)) return NextResponse.json({ message: 'Bad tag' }, { status: 400 });
  revalidateTag(tag, { expire: 0 }); // next request refetches immediately
  return NextResponse.json({ revalidated: tag });
}
