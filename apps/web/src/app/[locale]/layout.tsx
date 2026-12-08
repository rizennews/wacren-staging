import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Atkinson_Hyperlegible, IBM_Plex_Mono, Outfit } from 'next/font/google';
import Script from 'next/script';
import type { ReactNode } from 'react';
import { A11Y_INIT_SCRIPT } from '@/components/AccessibilityMenu';
import { Footer } from '@/components/Footer';
import { Header } from '@/components/Header';
import { SiteContact } from '@/components/SiteContact';
import { LinkPreviews } from '@/components/LinkPreviews';
import { ScrollReveal } from '@/components/ScrollReveal';
import { ScrollToTop } from '@/components/ScrollToTop';
import { SITE_URL } from '@/lib/api';
import { getDict, isLocale, LOCALES } from '@/lib/i18n';
import '../globals.css';

const outfit = Outfit({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600', '700', '800'], display: 'swap', variable: '--font-outfit' });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-ibm-mono' });
const atkinson = Atkinson_Hyperlegible({ subsets: ['latin', 'latin-ext'], weight: ['400', '700'], display: 'swap', variable: '--font-atkinson' });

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
    <html lang={locale} data-scroll-behavior="smooth" className={`${outfit.variable} ${ibmPlexMono.variable} ${atkinson.variable}`} suppressHydrationWarning>
      <body className="flex min-h-screen flex-col">
        <Script id="a11y-init" strategy="afterInteractive">{A11Y_INIT_SCRIPT}</Script>
        <Header locale={locale} />
        <main id="main" tabIndex={-1} className="flex-1">{children}</main>
        <Footer locale={locale} />
        <ScrollReveal />
        <LinkPreviews />
        <SiteContact locale={locale} />
        <ScrollToTop label={getDict(locale).common.backToTop} />
      </body>
    </html>
  );
}
