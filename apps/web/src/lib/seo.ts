import type { Metadata } from 'next';
import { SITE_URL, textOf, type Entry } from './api';
import { LOCALES, lp, OG_LOCALES, type Locale } from './i18n';

interface Args {
  locale: Locale;
  title: string;
  description?: string | null;
  image?: string | null;
  /** path WITHOUT locale, e.g. '/news/foo' */
  path: string;
  /** other language versions, with a function turning each into its path */
  translations?: Entry['translations'];
  pathOf?: (t: { slug?: string; path?: string }) => string;
  type?: 'website' | 'article';
  publishedTime?: string | null;
  noindex?: boolean;
}

export function buildMetadata(a: Args): Metadata {
  const languages: Record<string, string> = {};
  if (a.translations?.length && a.pathOf) {
    for (const t of a.translations) languages[t.locale] = `${SITE_URL}${lp(t.locale, a.pathOf(t))}`;
    if (languages.en) languages['x-default'] = languages.en;
  }
  const url = `${SITE_URL}${lp(a.locale, a.path)}`;
  const description = a.description ? textOf(a.description).slice(0, 200) : undefined;
  return {
    title: a.title,
    description,
    alternates: { canonical: url, ...(Object.keys(languages).length ? { languages } : {}) },
    robots: a.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: a.type ?? 'website', url, title: a.title, description, siteName: 'WACREN', locale: OG_LOCALES[a.locale],
      ...(a.image ? { images: [{ url: a.image }] } : {}),
      ...(a.type === 'article' && a.publishedTime ? { publishedTime: a.publishedTime } : {}),
    },
    twitter: { card: a.image ? 'summary_large_image' : 'summary', title: a.title, description },
  };
}

export const allLocalesAlternates = (path: string) => ({
  canonical: undefined,
  languages: Object.fromEntries(LOCALES.map((l) => [l, `${SITE_URL}${lp(l, path)}`])),
});
