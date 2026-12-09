import type { Metadata } from 'next';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { ContactForm } from '@/components/Forms';
import { Reveal } from '@/components/Reveal';
import { Container } from '@/components/ui';
import { apiGet } from '@/lib/api';
import { getDict, isLocale, type Locale } from '@/lib/i18n';
import { buildMetadata } from '@/lib/seo';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const l: Locale = isLocale(locale) ? locale : 'en';
  return buildMetadata({
    locale: l,
    title: getDict(l).contact.title,
    path: '/contact',
  });
}

interface ContactSettings {
  email?: string;
  phone?: string;
  whatsapp?: string;
  address?: string;
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale: raw } = await params;
  const locale: Locale = isLocale(raw) ? raw : 'en';
  const d = getDict(locale);

  const settings = await apiGet<{ contact?: ContactSettings }>('/settings', ['settings']).catch(() => null);
  const c = settings?.contact;
  const splitLines = (s?: string) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);
  const INFO_ITEMS = [
    {
      icon: MapPin,
      label: 'Office Location',
      lines: splitLines(c?.address).length ? splitLines(c?.address) : ['VCG Complex, Accra', 'Ghana'],
    },
    {
      icon: Phone,
      label: 'Phone',
      lines: [
        ...(c?.phone?.trim() ? [c.phone.trim()] : ['+233 30 274 4712']),
        ...(c?.whatsapp?.trim() ? [c.whatsapp.trim()] : []),
      ],
    },
    {
      icon: Mail,
      label: 'Email',
      lines: c?.email?.trim() ? [c.email.trim()] : ['secretariat@wacren.net'],
    },
    {
      icon: Clock,
      label: 'Business Hours',
      lines: ['Mon – Fri: 08:30 – 17:00 GMT'],
    },
  ];

  return (
    <>
      <section className="relative overflow-x-clip bg-gradient-to-br from-[#002642] via-[#00395e] to-[#0072bc] pb-20 pt-28 text-white sm:pb-28 sm:pt-36">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(45rem_24rem_at_80%_10%,rgba(124,196,242,0.22),transparent)]"
        />
        <Container className="relative text-center">
          <h1 className="mx-auto max-w-3xl text-balance text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            {d.contact.title}
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-pretty text-base leading-relaxed text-white/85 sm:text-lg">
            {d.contact.intro}
          </p>
        </Container>
        <svg
          aria-hidden
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 -bottom-[2px] h-8 w-full fill-[var(--steadymeet-canvas)] sm:h-12"
        >
          <path d="M0,0 C360,56 1080,56 1440,0 L1440,56 L0,56 Z" />
        </svg>
      </section>

      <Container className="py-12 sm:py-16">
        <Reveal className="mx-auto max-w-2xl">
          <ContactForm d={d} locale={locale} />
        </Reveal>

        {/* 4-Column Hairline Info Strip */}
        <div className="mt-16 grid divide-y divide-line border-y border-line sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
          {INFO_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="px-0 py-7 sm:px-6 first:sm:pl-0 last:sm:pr-0">
                <Icon aria-hidden className="h-5 w-5 text-brand" strokeWidth={1.75} />
                <h3 className="mt-4 text-sm font-bold text-navy">{item.label}</h3>
                <div className="mt-1.5 space-y-0.5 text-sm text-muted">
                  {item.lines.map((line) => (
                    <p key={line}>{line}</p>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Full-Width Editorial Photo Banner */}
        <Reveal delay={0.12} className="mt-12">
          <div className="aspect-[16/9] overflow-hidden rounded-2xl border border-line/80 bg-ice">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/contact-banner.jpg"
              alt="WACREN Secretariat and community"
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover object-[50%_20%]"
            />
          </div>
        </Reveal>
      </Container>
    </>
  );
}
