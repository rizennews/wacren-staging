import { NextRequest, NextResponse } from 'next/server';
import { API_URL, COOKIE } from '@/lib/auth';

// Forwards browser calls to the NestJS API, adding the JWT from the httpOnly cookie.
// Only /admin/* and /auth/* (except login) are reachable.
async function handler(req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path } = await ctx.params;
  const joined = path.join('/');
  if (!['admin', 'auth'].includes(path[0]) || joined === 'auth/login') return NextResponse.json({ message: 'Not allowed' }, { status: 403 });

  const mutating = !['GET', 'HEAD'].includes(req.method);
  if (mutating) {
    // CSRF guard on top of SameSite=Lax: the request must come from this site
    const origin = req.headers.get('origin');
    if (origin && new URL(origin).host !== req.headers.get('host')) return NextResponse.json({ message: 'Bad origin' }, { status: 403 });
  }
  const token = req.cookies.get(COOKIE)?.value;
  if (!token) return NextResponse.json({ message: 'Not signed in' }, { status: 401 });

  const headers = new Headers({ authorization: `Bearer ${token}` });
  const ct = req.headers.get('content-type');
  if (ct) headers.set('content-type', ct);
  let upstream: Response;
  try {
    upstream = await fetch(`${API_URL}/${path.map(encodeURIComponent).join('/')}${req.nextUrl.search}`, {
      method: req.method, headers, body: mutating ? await req.arrayBuffer() : undefined, cache: 'no-store',
    });
  } catch {
    return NextResponse.json({ message: 'Cannot reach the API' }, { status: 502 });
  }
  const out = new NextResponse(upstream.status === 204 ? null : await upstream.arrayBuffer(), { status: upstream.status });
  for (const h of ['content-type', 'content-disposition']) { const v = upstream.headers.get(h); if (v) out.headers.set(h, v); }
  return out;
}

export { handler as GET, handler as POST, handler as PUT, handler as PATCH, handler as DELETE };
