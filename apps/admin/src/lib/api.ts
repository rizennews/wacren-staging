export class ApiError extends Error {
  constructor(public status: number, message: string) { super(message); }
}

export interface Page<T = any> { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number } }

/** Calls the NestJS API through the Next.js proxy (JWT is attached server-side from the httpOnly cookie). */
export async function api<T = any>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`/api/proxy/${path.replace(/^\//, '')}`, {
    ...rest,
    headers: { ...(json !== undefined ? { 'content-type': 'application/json' } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    cache: 'no-store',
  });
  if (res.status === 401 && typeof window !== 'undefined' && !path.startsWith('auth/change-password')) {
    window.location.href = '/login';
    throw new ApiError(401, 'Session expired');
  }
  const text = await res.text();
  let body: any = text;
  try { body = text ? JSON.parse(text) : null; } catch { /* non-JSON */ }
  if (!res.ok) {
    const m = body?.message;
    throw new ApiError(res.status, Array.isArray(m) ? m.join(', ') : m ?? `Request failed (${res.status})`);
  }
  return body as T;
}

export function qs(params: Record<string, string | number | undefined | null>) {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : '';
}
