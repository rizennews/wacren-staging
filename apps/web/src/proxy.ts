import { NextRequest, NextResponse } from 'next/server';

const LOCALES = ['en', 'fr', 'pt'];

function negotiate(accept: string | null): string {
  if (!accept) return 'en';
  const langs = accept.split(',').map((p) => { const [l, q] = p.trim().split(';q='); return { l: l.slice(0, 2).toLowerCase(), q: q ? Number(q) : 1 }; }).sort((a, b) => b.q - a.q);
  return langs.find((x) => LOCALES.includes(x.l))?.l ?? 'en';
}

// Every public URL lives under /en, /fr or /pt. Bare URLs (incl. old links) are sent to the visitor's language.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (LOCALES.includes(pathname.split('/')[1])) {
    // let the not-found page know which language it is in
    const headers = new Headers(req.headers);
    headers.set('x-pathname', pathname);
    return NextResponse.next({ request: { headers } });
  }
  const cookie = req.cookies.get('wacren_locale')?.value;
  const locale = cookie && LOCALES.includes(cookie) ? cookie : negotiate(req.headers.get('accept-language'));
  const url = req.nextUrl.clone();
  url.pathname = `/${locale}${pathname === '/' ? '' : pathname}`;
  return NextResponse.redirect(url, 307);
}

// skip API routes, Next internals and anything with a file extension (images, sitemap.xml, robots.txt…)
export const config = { matcher: ['/((?!api|_next|.*\\..*).*)'] };
