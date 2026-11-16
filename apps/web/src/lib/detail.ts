import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { bodyHtml, one, textOf, type Entry } from './api';
import { getDict, isLocale, type Locale } from './i18n';
import { imageOf, ROUTE } from './routes';
import { buildMetadata } from './seo';

type P = { params: Promise<{ locale: string; slug: string }> };
const loc = (v: string): Locale => (isLocale(v) ? v : 'en');

export function detailMetadata(resource: string, article = false) {
  return async ({ params }: P): Promise<Metadata> => {
    const { locale, slug } = await params;
    const l = loc(locale);
    const e = await one(resource, slug, l);
    if (!e) return {};
    return buildMetadata({
      locale: l, title: e.title ?? e.name ?? '', path: ROUTE[resource](e), translations: e.translations, pathOf: ROUTE[resource],
      description: e.excerpt ?? e.summary ?? e.description ?? textOf(bodyHtml(e)), image: imageOf(e)?.url,
      type: article ? 'article' : 'website', publishedTime: e.publishedAt,
    });
  };
}

export async function loadDetail(resource: string, params: P['params']) {
  const { locale, slug } = await params;
  const l = loc(locale);
  const e = await one(resource, decodeURIComponent(slug), l);
  if (!e) notFound();
  return { e: e as Entry, locale: l, d: getDict(l) };
}
