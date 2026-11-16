'use client';

import { useParams } from 'next/navigation';
import { Container } from '@/components/ui';
import { getDict, isLocale } from '@/lib/i18n';

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { locale } = useParams<{ locale: string }>();
  const d = getDict(isLocale(locale) ? locale : 'en');
  return (
    <Container narrow className="py-24 text-center">
      <h1 className="text-3xl font-bold text-navy">{d.errors.error}</h1>
      <p className="mt-3 text-muted">{d.errors.errorText}</p>
      <button onClick={reset} className="mt-8 rounded-lg bg-brand px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-dark">{d.errors.retry}</button>
    </Container>
  );
}
