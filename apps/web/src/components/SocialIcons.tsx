import { Camera, Clapperboard } from 'lucide-react';
import type { ReactNode } from 'react';

export const SOCIAL_ORDER = ['facebook', 'x', 'linkedin', 'bluesky', 'mastodon', 'photos', 'video'] as const;
export type SocialNetwork = (typeof SOCIAL_ORDER)[number];
/** Brand names are the same in every language; `photos` and `video` are named from the dictionary by the caller. */
export const BRAND_NAMES: Record<'facebook' | 'x' | 'linkedin' | 'bluesky' | 'mastodon', string> = { facebook: 'Facebook', x: 'X', linkedin: 'LinkedIn', bluesky: 'Bluesky', mastodon: 'Mastodon' };

const GLYPHS: Record<Exclude<SocialNetwork, 'photos' | 'video'>, ReactNode> = {
  facebook: <path d="M13.5 21v-8h2.7l.5-3.2h-3.2V7.8c0-.9.3-1.6 1.7-1.6h1.6V3.3C16.5 3.2 15.5 3 14.4 3 12 3 10.4 4.5 10.4 7.1v2.7H7.7V13h2.7v8h3.1z" fill="currentColor" />,
  x: <><path d="M4.5 4h4l11 16h-4z" fill="currentColor" /><path d="M19 4l-6 6.8M5 20l6-6.8" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" /></>,
  linkedin: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" fill="none" stroke="currentColor" strokeWidth="1.7" /><circle cx="8.2" cy="8.4" r="1.25" fill="currentColor" /><path d="M7.2 10.8h2v6.2h-2zM11.2 10.8h1.9v.9c.4-.7 1.1-1.1 2.1-1.1 1.8 0 2.7 1.1 2.7 3.1V17h-2v-3c0-.9-.4-1.5-1.2-1.5-.9 0-1.5.6-1.5 1.7V17h-2z" fill="currentColor" /></>,
  bluesky: <path fill="currentColor" d="M12 10.8c-1.087-2.114-4.046-6.053-6.798-7.995C2.566.944 1.561 1.266.902 1.565.139 1.908 0 3.08 0 3.768c0 .69.378 5.65.624 6.479.815 2.736 3.713 3.66 6.383 3.364.136-.02.275-.039.415-.056-.138.022-.276.04-.415.056-3.912.58-7.387 2.005-2.83 7.078 5.013 5.19 6.87-1.113 7.823-4.308.953 3.195 2.05 9.271 7.733 4.308 4.267-4.308 1.172-6.498-2.74-7.078a8.741 8.741 0 0 1-.415-.056c.14.017.279.036.415.056 2.67.297 5.568-.628 6.383-3.364.246-.828.624-5.79.624-6.478 0-.69-.139-1.861-.902-2.206-.659-.298-1.664-.62-4.3 1.24C16.046 4.748 13.087 8.687 12 10.8z" />,
  mastodon: <path fill="currentColor" d="M21.3 14.1c-.3 1.6-2.9 3.4-5.8 3.7-1.5.2-3 .4-4.6.3-2.6-.1-4.6-.6-4.6-.6 0 .3 0 .5.1.7.3 2.5 2.5 2.7 4.5 2.7 2.1.1 3.9-.5 3.9-.5l.1 1.9s-1.5.8-4.1.9c-1.4.1-3.2 0-5.3-.6-4.5-1.2-5.3-6-5.4-10.9 0-1.4 0-2.8 0-4C.2 3.1 3.7 1.8 6.9 1.5c3.3-.3 6.9-.3 10.2 0 3.2.3 6.7 1.6 6.8 6.2 0 1.3-.1 4.1-.6 6.4ZM17.6 8.3c0-1.4-.4-2.5-1.1-3.3-.7-.8-1.7-1.2-2.9-1.2-1.4 0-2.4.5-3.1 1.6l-.7 1.1-.7-1.1C8.4 4.3 7.4 3.8 6 3.8c-1.2 0-2.2.4-2.9 1.2-.7.8-1.1 1.9-1.1 3.3v6.8h2.7V8.5c0-1.4.6-2.1 1.7-2.1 1.3 0 1.9.8 1.9 2.4v3.6h2.7V8.8c0-1.6.6-2.4 1.9-2.4 1.1 0 1.7.7 1.7 2.1v6.6h2.7V8.3Z" />,
};

export function SocialIcon({ network, className = 'h-[1.1rem] w-[1.1rem]' }: { network: SocialNetwork; className?: string }) {
  if (network === 'photos') return <Camera aria-hidden className={className} strokeWidth={1.8} />;
  if (network === 'video') return <Clapperboard aria-hidden className={className} strokeWidth={1.8} />;
  return <svg viewBox="0 0 24 24" className={className} aria-hidden focusable="false">{GLYPHS[network]}</svg>;
}

/** Icons for every network that has a link (links are edited in the admin: Settings -> Social links) */
export function SocialLinks({ links, names, newTab, label, size = 'sm' }: { links: Partial<Record<SocialNetwork, string>>; names: Record<SocialNetwork, string>; newTab: string; label: string; size?: 'sm' | 'lg' }) {
  const shown = SOCIAL_ORDER.filter((n) => links[n]);
  if (!shown.length) return null;
  const lg = size === 'lg';
  return (
    <ul aria-label={label} className={lg ? 'flex flex-wrap items-center gap-2' : 'flex items-center'}>
      {shown.map((n) => (
        <li key={n}>
          <a href={links[n]} target="_blank" rel="noopener noreferrer" aria-label={`${names[n]} (${newTab})`} title={names[n]}
            className={lg
              ? 'flex h-10 w-10 items-center justify-center rounded-full border border-white/25 text-white/90 transition hover:border-white hover:bg-white hover:text-navy'
              : 'flex h-8 w-8 items-center justify-center rounded-md text-white/85 transition hover:bg-white/15 hover:text-white'}>
            <SocialIcon network={n} className={lg ? 'h-5 w-5' : undefined} />
          </a>
        </li>
      ))}
    </ul>
  );
}
