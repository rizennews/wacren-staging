import { redirect } from 'next/navigation';
import { isLocale, lp } from '@/lib/i18n';

export default async function TagPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  redirect(`${lp(isLocale(locale) ? locale : 'en', '/media-centre/news')}?tag=${encodeURIComponent(slug)}`);
}
