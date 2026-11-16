import { permanentRedirect } from 'next/navigation';
import { isLocale, lp } from '@/lib/i18n';

export default async function EngageNewsletter({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  permanentRedirect(lp(isLocale(locale) ? locale : 'en', '/newsletters'));
}
