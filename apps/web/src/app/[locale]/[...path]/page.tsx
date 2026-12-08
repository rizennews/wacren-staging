import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { MailingLists } from '@/components/CommunityPages';
import { NetworkShowcase, SectionPanels, ServicesShowcase, type PanelItem } from '@/components/ServicesShowcase';
import { Container, FallbackNotice, PageHero, Prose, cx } from '@/components/ui';
import { bodyHtml, list, pageByPath, textOf } from '@/lib/api';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { findRedirect } from '@/lib/redirects';
import { CMS_PANELS } from '@/lib/indexPanels';
import { hrefFor } from '@/lib/routes';
import { buildMetadata } from '@/lib/seo';

type P = { params: Promise<{ locale: string; path: string[] }> };
const join = (path: string[]) => path.map((s) => decodeURIComponent(s)).join('/');

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, path } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  const page = await pageByPath(join(path), l).catch(() => null);
  if (!page) return {};
  return buildMetadata({ locale: l, title: page.title, description: page.summary ?? textOf(bodyHtml(page)), image: page.heroImage?.url, path: `/${page.path}`, translations: page.translations, pathOf: (t) => `/${t.path}` });
}

/** Every CMS page (services, network, about-us, microsites, legacy campaign pages…) is served from here by its path. */
export default async function CmsPage({ params }: P) {
  const { locale: raw, path } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const p = join(path);
  const page = await pageByPath(p, locale).catch(() => null);
  if (!page) {
    const r = await findRedirect(`/${locale}/${p}`, locale).catch(() => null);
    if (r) (r.permanent ? permanentRedirect : redirect)(r.to);
    notFound();
  }

  const [parent, siblings] = await Promise.all([
    page.parentPath ? pageByPath(page.parentPath, locale) : null,
    page.section ? list('pages', locale, { section: page.section, limit: 100 }) : null,
  ]);
  const crumbs = [...(parent ? [{ label: parent.title, href: lp(locale, `/${parent.path}`) }] : []), { label: page.title }];
  const nav = siblings?.data.filter((s) => s.parentPath === page.section || s.path === page.section || s.parentPath === page.parentPath || s.path === page.parentPath) ?? [];
  const showNav = nav.length > 1;
  const isServicesIndex = page.path === 'services';
  const isNetworkIndex = page.path === 'network';
  const networkPages = isNetworkIndex ? await list('pages', locale, { parent: 'network', limit: 30 }) : null;
  const cmsIndex = page.path === 'about-us' ? 'about' : page.path === 'community' ? 'community' : null;
  const cmsKids = cmsIndex ? await list('pages', locale, { parent: page.path, limit: 30 }) : null;
  const cmsItems: PanelItem[] = cmsIndex && cmsKids ? CMS_PANELS[cmsIndex].flatMap((def) => {
    const e = cmsKids.data.find((k) => (k.path ?? k.slug ?? '').includes(def.match));
    if (e) return [{ id: e.id, href: hrefFor('pages', locale, e), title: e.title, key: def.key, tone: def.tone, art: def.art }];
    return def.fallback ? [{ id: def.key, href: lp(locale, def.fallback), title: d.nav.contact, key: def.key, tone: def.tone, art: def.art }] : [];
  }) : [];
  const services = isServicesIndex ? await list('pages', locale, { parent: 'services', limit: 30 }) : null;

  if (page.path === 'community/lists') return (
    <>
      <PageHero title={page.title} locale={locale} d={d} crumbs={crumbs} image={page.heroImage} />
      {page.locale !== locale && <Container className="pt-6"><FallbackNotice show d={d} /></Container>}
      <MailingLists html={bodyHtml(page)} locale={locale} />
    </>
  );

  if (cmsIndex && cmsItems.length > 0) return (
    <>
      <PageHero title={page.title} locale={locale} d={d} crumbs={crumbs} image={page.heroImage} />
      {page.locale !== locale && <Container className="pt-6"><FallbackNotice show d={d} /></Container>}
      <SectionPanels items={cmsItems} index={cmsIndex} locale={locale} />
    </>
  );

  if (networkPages && networkPages.data.length > 0) return (
    <>
      <PageHero title={page.title} locale={locale} d={d} crumbs={crumbs} image={page.heroImage} />
      {page.locale !== locale && <Container className="pt-6"><FallbackNotice show d={d} /></Container>}
      <NetworkShowcase pages={networkPages.data} locale={locale} />
    </>
  );

  if (services && services.data.length > 0) return (
    <>
      <PageHero title={page.title} locale={locale} d={d} crumbs={crumbs} image={page.heroImage} />
      {page.locale !== locale && <Container className="pt-6"><FallbackNotice show d={d} /></Container>}
      <ServicesShowcase services={services.data} locale={locale} hideAll />
    </>
  );

  return (
    <>
      <PageHero title={page.title} locale={locale} d={d} crumbs={crumbs} image={page.heroImage} />
      <Container className="py-10 sm:py-14">
        <FallbackNotice show={page.locale !== locale} d={d} />
        <div className={cx(showNav && 'grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)]')}>
          {showNav && (
            <nav aria-label={page.title} className="lg:sticky lg:top-40 lg:self-start">
              <ul className="space-y-1 rounded-xl border border-line bg-white p-2">
                {nav.map((s) => <li key={s.id}><Link href={lp(locale, `/${s.path}`)} aria-current={s.path === page.path ? 'page' : undefined} className={cx('block rounded-lg px-3 py-2 text-sm hover:bg-sky', s.path === page.path ? 'bg-sky font-semibold text-brand-text' : 'text-ink')}>{s.title}</Link></li>)}
              </ul>
            </nav>
          )}
          <Prose html={bodyHtml(page)} locale={locale} />
        </div>
      </Container>
    </>
  );
}
