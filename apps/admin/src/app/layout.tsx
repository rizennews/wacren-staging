import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import { IBM_Plex_Mono, Outfit } from 'next/font/google';
import { Providers } from '@/components/Providers';
import './globals.css';

// Same typefaces as the public site (apps/web): Outfit for text/UI, IBM Plex Mono for numbers/labels.
const outfit = Outfit({ subsets: ['latin', 'latin-ext'], weight: ['300', '400', '500', '600', '700', '800'], display: 'swap', variable: '--font-outfit' });
const ibmPlexMono = IBM_Plex_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], display: 'swap', variable: '--font-ibm-mono' });

export const metadata: Metadata = { title: { default: 'WACREN Admin', template: '%s · WACREN Admin' }, robots: { index: false, follow: false } };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${ibmPlexMono.variable}`}>
      <body><Providers>{children}</Providers></body>
    </html>
  );
}
