export type SP = Promise<Record<string, string | string[] | undefined>>;
export const str = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) || undefined;
export const pageNum = (v: string | string[] | undefined) => Math.max(1, parseInt(str(v) ?? '1', 10) || 1);
/** Build a querystring from non-empty values */
export const withQuery = (base: string, q: Record<string, string | number | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(q)) if (v !== undefined && v !== '' && !(k === 'page' && v === 1)) s.set(k, String(v));
  const out = s.toString();
  return out ? `${base}?${out}` : base;
};
