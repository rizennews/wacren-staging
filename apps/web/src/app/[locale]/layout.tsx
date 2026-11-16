import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SITE_URL } from '@/lib/api';
import { getDict, isLocale, LOCALES } from '@/lib/i18n';
import '../globals.css';

// content comes from the API at request time (cached per fetch and refreshed on publish)
export const dynamic = 'force-dynamic';

export function generateStaticParams() { return LOCALES.map((locale) => ({ locale })); }

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const d = getDict(isLocale(locale) ? locale : 'en');
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: `WACREN – ${d.footer.tagline}`, template: '%s | WACREN' },
    description: d.home.heroText,
    applicationName: 'WACREN',
    alternates: { types: { 'application/rss+xml': `/${locale}/feed.xml` } },
  };
}

export default async function LocaleLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return (
    <html lang={locale}>
      <body className="flex min-h-screen flex-col">
        <Header locale={locale} />
        <main id="main" className="flex-1">{children}</main>
        <Footer locale={locale} />
      </body>
    </html>
  );
}
