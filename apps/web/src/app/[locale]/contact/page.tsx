import type { Metadata } from 'next';
import { ContactForm } from '@/components/Forms';
import { Container, PageHero } from '@/components/ui';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params; const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({ locale: l, title: getDict(l).contact.title, path: '/contact' });
}

export default async function Contact({ params }: { params: Promise<{ locale: string }> }) {
  const { locale: raw } = await params; const locale: Locale = isLocale(raw) ? raw : 'en'; const d = getDict(locale);
  return (
    <>
      <PageHero title={d.contact.title} intro={d.contact.intro} locale={locale} d={d} crumbs={[{ label: d.nav.contact }]} />
      <Container narrow className="py-12"><ContactForm d={d} locale={locale} /></Container>
    </>
  );
}
