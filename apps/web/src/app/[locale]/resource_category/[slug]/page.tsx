import { redirect } from 'next/navigation';
import { lp, isLocale } from '@/lib/i18n';

export default async function ResourceCategory({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  redirect(`${lp(isLocale(locale) ? locale : 'en', '/media-centre/resources')}?category=${encodeURIComponent(slug)}`);
}
