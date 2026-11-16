import type { Metadata } from 'next';
import Link from 'next/link';
import { Calendar, FileDown, Images, Mail, Newspaper, Video } from 'lucide-react';
import { Container, PageHero } from '@/components/ui';
import { getDict, isLocale, lp, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).nav.media, path: '/media-centre' });
}

export default async function MediaCentre({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  const items = [
    { href: '/media-centre/news', label: d.nav.news, icon: Newspaper }, { href: '/media-centre/events', label: d.nav.events, icon: Calendar },
    { href: '/media-centre/videos', label: d.nav.videos, icon: Video }, { href: '/media-centre/photos', label: d.nav.photos, icon: Images },
    { href: '/media-centre/resources', label: d.nav.resources, icon: FileDown }, { href: '/newsletters', label: d.nav.newsletters, icon: Mail },
  ];
  return (
    <>
      <PageHero title={d.nav.media} locale={locale} d={d} crumbs={[{ label: d.nav.media }]} />
      <Container className="py-12">
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ href, label, icon: I }) => (
            <li key={href}><Link href={lp(locale, href)} className="group flex items-center gap-4 rounded-xl border border-line bg-white p-6 transition hover:border-brand hover:shadow-lg">
              <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-sky text-brand group-hover:bg-brand group-hover:text-white"><I className="h-7 w-7" /></span>
              <span className="text-xl font-semibold text-navy">{label}</span></Link></li>
          ))}
        </ul>
      </Container>
    </>
  );
}
