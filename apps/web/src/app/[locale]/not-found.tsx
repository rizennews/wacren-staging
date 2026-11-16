import Link from 'next/link';
import { headers } from 'next/headers';
import { Container, ButtonLink } from '@/components/ui';
import { getDict, isLocale, lp } from '@/lib/i18n';

export default async function NotFound() {
  const h = await headers();
  const seg = (h.get('x-pathname') ?? '').split('/')[1];
  const locale = isLocale(seg) ? seg : 'en';
  const d = getDict(locale);
  return (
    <Container narrow className="py-24 text-center">
      <p className="text-6xl font-bold text-brand">404</p>
      <h1 className="mt-4 text-3xl font-bold text-navy">{d.errors.notFound}</h1>
      <p className="mt-3 text-muted">{d.errors.notFoundText}</p>
      <div className="mt-8"><ButtonLink href={lp(locale)}>{d.errors.backHome}</ButtonLink></div>
    </Container>
  );
}
