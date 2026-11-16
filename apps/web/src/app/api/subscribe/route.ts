import { NextRequest, NextResponse } from 'next/server';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';

export async function POST(req: NextRequest) {
  const b = await req.json().catch(() => null);
  if (!b || typeof b.email !== 'string') return NextResponse.json({ message: 'Bad request' }, { status: 400 });
  const locale = ['en', 'fr', 'pt'].includes(b.locale) ? b.locale : 'en';
  try {
    const r = await fetch(`${API}/subscribe`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email: b.email, locale }), cache: 'no-store' });
    return NextResponse.json({ ok: r.ok }, { status: r.ok ? 200 : r.status === 429 ? 429 : 400 });
  } catch { return NextResponse.json({ message: 'Unavailable' }, { status: 502 }); }
}
