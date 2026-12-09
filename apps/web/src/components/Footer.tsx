import Link from 'next/link';
import { apiGet } from '@/lib/api';
import { getDict, lp, type Locale } from '@/lib/i18n';
import { SubscribeForm } from './Forms';
import { BRAND_NAMES, SocialLinks, type SocialNetwork } from './SocialIcons';
import { Container } from './ui';

const FALLBACK_SOCIAL: Partial<Record<SocialNetwork, string>> = {
  linkedin: 'https://www.linkedin.com/company/wacren/',
  x: 'https://x.com/WACREN',
  mastodon: 'https://mastodon.social/@WACREN',
  bluesky: 'https://bsky.app/profile/wacren.bsky.social',
  facebook: 'https://www.facebook.com/wacren/',
  video: 'https://www.youtube.com/@wacren',
  photos: 'https://photos.wacren.net/',
};

async function social(): Promise<Partial<Record<SocialNetwork, string>>> {
  try {
    const s = (
      await apiGet<{ social?: Partial<Record<SocialNetwork, string>> }>(
        '/settings',
        ['settings'],
      )
    )?.social;
    if (s && Object.values(s).some(Boolean)) return s;
  } catch {
    /* fallback below */
  }
  return FALLBACK_SOCIAL;
}

export async function Footer({ locale }: { locale: Locale }) {
  const d = getDict(locale);
  const links = await social();

  const colHeading = 'text-sm font-bold tracking-tight text-white';
  const colLink =
    'text-sm text-white/75 transition hover:text-accent hover:underline';

  return (
    <footer className="mt-auto border-t-[3px] border-accent bg-[#00395e] text-white">
      {/* Top tier: Brand + Socials + Navigation Columns */}
      <Container className="py-14 sm:py-16">
        <div className="grid gap-12 lg:grid-cols-[15rem_minmax(0,1fr)] lg:gap-14">
          {/* Left: WACREN logo + circular social icons */}
          <div>
            <Link
              href={lp(locale)}
              aria-label="WACREN – home"
              className="inline-flex items-center rounded-xl bg-white px-3 py-2 shadow-sm"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/wacren-logo.png"
                alt="WACREN"
                width={85}
                height={60}
                className="h-11 w-auto"
              />
            </Link>
            <p className="mt-4 text-xs leading-relaxed text-white/70">
              {d.footer.tagline}
            </p>
            <div className="mt-5">
              <SocialLinks
                size="lg"
                links={links}
                label={d.nav.social}
                newTab={d.nav.newTab}
                names={{
                  ...BRAND_NAMES,
                  photos: d.nav.photos,
                  video: d.nav.videos,
                }}
              />
            </div>
          </div>

          {/* Right: 4 clean navigation columns */}
          <nav
            aria-label={d.footer.explore}
            className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-4"
          >
            <div>
              <h2 className={colHeading}>
                <Link href={lp(locale, '/about-us')} className="hover:underline">
                  {d.nav.about}
                </Link>
              </h2>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link href={lp(locale, '/about-us/corporate-information')} className={colLink}>
                    {d.nav.corporate}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/governance')} className={colLink}>
                    {d.nav.governance}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/about-us/secretariat')} className={colLink}>
                    {d.nav.secretariat}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/about-us/careers')} className={colLink}>
                    {d.nav.careers}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={colHeading}>
                <Link href={lp(locale, '/services')} className="hover:underline">
                  {d.nav.services}
                </Link>
              </h2>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link href={lp(locale, '/services')} className={colLink}>
                    {d.nav.services}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/projects')} className={colLink}>
                    {d.nav.projects}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/programmes')} className={colLink}>
                    {d.nav.programmes}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/network/infrastructure-maps')} className={colLink}>
                    {d.nav.infraMaps}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/network/global-ren-operations')} className={colLink}>
                    {d.nav.globalRen}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={colHeading}>
                <Link href={lp(locale, '/community')} className="hover:underline">
                  {d.nav.community}
                </Link>
              </h2>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link href={lp(locale, '/community/members')} className={colLink}>
                    {d.nav.members}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/community/partners')} className={colLink}>
                    {d.nav.partners}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/community/lists')} className={colLink}>
                    {d.nav.lists}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h2 className={colHeading}>
                <Link href={lp(locale, '/media-centre')} className="hover:underline">
                  {d.nav.media}
                </Link>
              </h2>
              <ul className="mt-4 space-y-2.5">
                <li>
                  <Link href={lp(locale, '/media-centre/news')} className={colLink}>
                    {d.nav.news}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/media-centre/events')} className={colLink}>
                    {d.nav.events}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/media-centre/resources')} className={colLink}>
                    {d.nav.resources}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/media-centre/videos')} className={colLink}>
                    {d.nav.videos}
                  </Link>
                </li>
                <li>
                  <Link href={lp(locale, '/newsletters')} className={colLink}>
                    {d.nav.newsletters}
                  </Link>
                </li>
              </ul>
            </div>

          </nav>
        </div>
      </Container>

      {/* Bottom tier: Copyright + Legal Links + Newsletter */}
      <div className="border-t border-white/15">
        <Container className="grid gap-10 py-10 lg:grid-cols-[15rem_minmax(0,1fr)_minmax(0,22rem)] lg:items-start lg:gap-14">
          <div className="text-xs leading-relaxed text-white/70">
            <p className="font-semibold text-white">
              © {new Date().getFullYear()} WACREN
            </p>
            <p className="mt-1">{d.footer.rights}</p>
          </div>

          <ul className="grid grid-cols-2 gap-x-8 gap-y-2.5 text-xs">
            <li>
              <Link href={lp(locale, '/privacy-policy-2')} className={colLink}>
                {d.footer.privacy}
              </Link>
            </li>
            <li>
              <Link href={lp(locale, '/network/acceptable-use-policy-2026')} className={colLink}>
                {d.nav.aup}
              </Link>
            </li>
            <li>
              <a href="/sitemap.xml" className={colLink}>
                {d.footer.sitemap}
              </a>
            </li>
            <li>
              <a href={`/${locale}/feed.xml`} className={colLink}>
                {d.footer.rss}
              </a>
            </li>
          </ul>

          <div>
            <h2 className="mb-3 text-xs font-bold tracking-wide text-white">
              {d.home.stayInformed}
            </h2>
            <SubscribeForm d={d} locale={locale} dark />
          </div>
        </Container>
      </div>
    </footer>
  );
}
