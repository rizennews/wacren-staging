import type { Locale } from './i18n';

const API = process.env.API_URL ?? 'http://localhost:4000/api/v1';
export const SITE_URL = (process.env.SITE_URL ?? 'http://localhost:3000').replace(/\/$/, '');

export interface Media { id: string; url: string; alt?: string | null; mime: string; size: number; width?: number | null; height?: number | null }
export interface Translation { locale: Locale; slug?: string; path?: string }
export interface Entry {
  id: string; locale: Locale; slug: string; title: string; name?: string;
  excerpt?: string | null; summary?: string | null; description?: string | null; body?: any;
  publishedAt?: string | null; startsAt?: string | null; endsAt?: string | null; closesAt?: string | null; location?: string | null;
  registrationUrl?: string | null; applyUrl?: string | null; videoUrl?: string; externalUrl?: string | null;
  position?: string | null; country?: string | null; websiteUrl?: string | null; kind?: 'MEMBER' | 'PARTNER'; group?: string; current?: boolean;
  path?: string; section?: string | null; parentPath?: string | null; sortOrder?: number;
  tags?: { name: string; slug: string }[]; issue?: { id: string; year: number; month: number | null; label: string } | null; category?: { slug: string; names: Record<string, string> } | null;
  coverImage?: Media | null; photo?: Media | null; logo?: Media | null; file?: Media | null; thumbnail?: Media | null; heroImage?: Media | null;
  highlights?: string | null; translations?: Translation[]; [k: string]: any;
}
export interface List<T = Entry> { data: T[]; meta: { page: number; limit: number; total: number; totalPages: number; years?: number[] } }

export class ApiDown extends Error {}

/** Cached GET against the API. Returns null for 404; throws for anything else (so the error page shows instead of caching a bad page). */
export async function apiGet<T = any>(path: string, tags: string[] = [], revalidate = 60): Promise<T | null> {
  let res: Response;
  try { res = await fetch(API + path, { next: { revalidate, tags }, signal: AbortSignal.timeout(process.env.NODE_ENV === 'development' ? 1200 : 5000) }); }
  catch { throw new ApiDown('API unreachable'); }
  if (res.status === 404) return null;
  if (!res.ok) throw new ApiDown(`API ${res.status} for ${path}`);
  return (await res.json()) as T;
}

type Q = Record<string, string | number | undefined | null>;
const qs = (q: Q) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  const out = s.toString();
  return out ? `?${out}` : '';
};

/**
 * A list grouped by year, like an archive: `?year=2025` shows that year, `?year=all` everything. With no year in the URL the newest
 * year that has content is shown (unless the visitor is searching or filtering, which spans all years).
 */
export async function listByYear(resource: string, locale: Locale, yearParam: string | undefined, q: Q = {}, spanAll = false): Promise<{ result: List; year: number | undefined }> {
  let year: number | undefined = /^\d{4}$/.test(yearParam ?? '') ? Number(yearParam) : undefined;
  if (yearParam === undefined && !spanAll) {
    const probe = await list(resource, locale, { ...q, limit: 1 });
    year = probe.meta.years?.[0];
  }
  return { result: await list(resource, locale, { ...q, year }), year };
}

export async function list(resource: string, locale: Locale, q: Q = {}): Promise<List> {
  try {
    const r = await apiGet<List>(`/${resource}${qs({ locale, ...q })}`, [resource]);
    return r ?? { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
  } catch (e) {
    if (process.env.NODE_ENV === 'development' && e instanceof ApiDown) return { data: [], meta: { page: 1, limit: 20, total: 0, totalPages: 1 } };
    throw e;
  }
}
export const one = (resource: string, slug: string, locale: Locale) =>
  apiGet<Entry>(`/${resource}/${encodeURIComponent(slug)}${qs({ locale })}`, [resource]);
export const pageByPath = (path: string, locale: Locale) =>
  apiGet<Entry>(`/pages/by-path${qs({ path, locale })}`, ['pages']);
export async function search(q: string, locale: Locale) {
  return apiGet<{ query: string; results: { type: string; title: string; slug?: string; path?: string; locale: Locale }[] }>(`/search${qs({ q, locale, limit: 12 })}`, [], 30);
}

export const textOf = (html: string | null | undefined) => (html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
export const bodyHtml = (e: Entry) => (typeof e.body === 'string' ? e.body : e.body?.content ?? '');
