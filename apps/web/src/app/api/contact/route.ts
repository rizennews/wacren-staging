import { NextRequest, NextResponse } from 'next/server';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b !== 'object') return NextResponse.json({ message: 'Bad request' }, { status: 400 });
  const locale = b.locale === 'fr' || b.locale === 'pt' || b.locale === 'en' ? b.locale : undefined;
  const body = { name: String(b.name ?? ''), email: String(b.email ?? ''), subject: b.subject ? String(b.subject) : undefined, message: String(b.message ?? ''), locale, website: b.website ? String(b.website) : undefined };
  try {
    const r = await fetch(`${API}/contact`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-forwarded-for': req.headers.get('x-forwarded-for') ?? '' }, body: JSON.stringify(body), cache: 'no-store' });
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : r.status === 429 ? 429 : 400 });
  } catch { return NextResponse.json({ message: 'Unavailable' }, { status: 502 }); }
}
