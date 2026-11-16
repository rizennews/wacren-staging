import { NextRequest, NextResponse } from 'next/server';
import { API_URL, COOKIE } from '@/lib/auth';

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  let res: Response;
  try {
    res = await fetch(`${API_URL}/auth/login`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), cache: 'no-store' });
  } catch {
    return NextResponse.json({ message: 'Cannot reach the API' }, { status: 502 });
  }
  const json = await res.json().catch(() => ({}));
  if (!res.ok) return NextResponse.json({ message: Array.isArray(json.message) ? json.message.join(', ') : json.message ?? 'Login failed' }, { status: res.status });
  const out = NextResponse.json({ user: json.user });
  out.cookies.set(COOKIE, json.accessToken, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 12 });
  return out;
}
