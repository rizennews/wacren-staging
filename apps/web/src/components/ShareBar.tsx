'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Link2, Mail } from 'lucide-react';

export interface ShareLabels {
  share: string;
  copy: string;
  copied: string;
}

const ICONS = {
  linkedin: (
    <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6ZM2 9h4v12H2zM4 6a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z" />
  ),
  x: (
    <path d="M18.2 2.25h3.3l-7.2 8.23 8.48 11.27h-6.64l-5.2-6.8-5.95 6.8H1.68l7.7-8.8L1.25 2.25h6.8l4.7 6.21 5.45-6.21Zm-1.16 17.52h1.83L7.03 4.13H5.07l11.97 15.64Z" />
  ),
  bluesky: (
    <path d="M12 10.8c-1.1-2.1-4.1-6-6.9-7.9C2.5 1.1 1.5 1.4 1.2 2c-.4.7-.4 3.4-.4 4.5 0 2 .9 3.6 2.8 4.2-1.8.4-2.8 1.4-2.4 3.4.5 2.8 2.4 5.7 5.5 5.4 2-.2 3.8-1.9 5.3-4.3 1.5 2.4 3.3 4.1 5.3 4.3 3.1.3 5-2.6 5.5-5.4.4-2-.6-3-2.4-3.4 1.9-.6 2.8-2.2 2.8-4.2 0-1.1 0-3.8-.4-4.5-.3-.6-1.3-.9-3.9.9-2.8 1.9-5.8 5.8-6.9 7.9Z" />
  ),
  mastodon: (
    <path d="M21.3 14.1c-.3 1.6-2.9 3.4-5.8 3.7-1.5.2-3 .4-4.6.3-2.6-.1-4.6-.6-4.6-.6 0 .3 0 .5.1.7.3 2.5 2.5 2.7 4.5 2.7 2.1.1 3.9-.5 3.9-.5l.1 1.9s-1.5.8-4.1.9c-1.4.1-3.2 0-5.3-.6-4.5-1.2-5.3-6-5.4-10.9 0-1.4 0-2.8 0-4C.2 3.1 3.7 1.8 6.9 1.5c3.3-.3 6.9-.3 10.2 0 3.2.3 6.7 1.6 6.8 6.2 0 1.3-.1 4.1-.6 6.4ZM17.6 8.3c0-1.4-.4-2.5-1.1-3.3-.7-.8-1.7-1.2-2.9-1.2-1.4 0-2.4.5-3.1 1.6l-.7 1.1-.7-1.1C8.4 4.3 7.4 3.8 6 3.8c-1.2 0-2.2.4-2.9 1.2-.7.8-1.1 1.9-1.1 3.3v6.8h2.7V8.5c0-1.4.6-2.1 1.7-2.1 1.3 0 1.9.8 1.9 2.4v3.6h2.7V8.8c0-1.6.6-2.4 1.9-2.4 1.1 0 1.7.7 1.7 2.1v6.6h2.7V8.3Z" />
  ),
  facebook: (
    <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5Z" />
  ),
  whatsapp: (
    <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.5 14.2c-.2.6-1.3 1.2-1.8 1.3-.5.1-1.1.1-1.8-.1-.4-.1-1-.3-1.7-.6-3-1.3-5-4.3-5.1-4.5-.2-.2-1.2-1.6-1.2-3.1s.8-2.2 1.1-2.5c.3-.3.6-.4.8-.4h.6c.2 0 .5 0 .7.5.2.6.8 2 .9 2.1.1.2.1.4 0 .6-.1.2-.2.3-.3.5l-.5.6c-.2.2-.3.4-.1.7.2.3.8 1.4 1.8 2.2 1.2 1.1 2.2 1.4 2.5 1.6.3.1.5.1.7-.1.2-.2.8-1 1-1.3.2-.3.5-.3.8-.2.3.1 2 .9 2.3 1.1.3.2.6.3.7.4.1.2.1.9-.1 1.5Z" />
  ),
};

/** Share icon buttons (LinkedIn, X, Bluesky, Mastodon, Facebook, WhatsApp, Email) + copy-link button. */
export function ShareBar({
  url,
  title,
  labels,
}: {
  url: string;
  title: string;
  labels: ShareLabels;
}) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  const both = encodeURIComponent(`${title} ${url}`);

  const btn =
    'flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-navy transition hover:border-navy hover:bg-navy hover:text-white dark:bg-[#0f1d2b] dark:text-white dark:hover:border-brand dark:hover:bg-brand';

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const i = document.createElement('input');
      i.value = url;
      document.body.appendChild(i);
      i.select();
      document.execCommand('copy');
      i.remove();
    }
    setCopied(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setCopied(false), 2200);
  };

  const links: { name: string; href: string; icon: React.ReactNode }[] = [
    { name: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`, icon: ICONS.linkedin },
    { name: 'X', href: `https://twitter.com/intent/tweet?url=${u}&text=${t}`, icon: ICONS.x },
    { name: 'Bluesky', href: `https://bsky.app/intent/compose?text=${both}`, icon: ICONS.bluesky },
    { name: 'Mastodon', href: `https://mastodon.social/share?text=${both}`, icon: ICONS.mastodon },
    { name: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${u}`, icon: ICONS.facebook },
    { name: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${both}`, icon: ICONS.whatsapp },
  ];

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <span className="mr-1 text-sm font-semibold text-navy">{labels.share}:</span>
      {links.map((item) => (
        <a
          key={item.name}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${labels.share} on ${item.name}`}
          title={item.name}
          className={btn}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            {item.icon}
          </svg>
        </a>
      ))}
      <a
        href={`mailto:?subject=${t}&body=${u}`}
        aria-label={`${labels.share} via Email`}
        title="Email"
        className={btn}
      >
        <Mail aria-hidden className="h-4 w-4" />
      </a>
      <button
        type="button"
        onClick={copy}
        aria-label={copied ? labels.copied : labels.copy}
        title={copied ? labels.copied : labels.copy}
        className={btn}
      >
        {copied ? (
          <Check aria-hidden className="h-4 w-4 text-brand-text" />
        ) : (
          <Link2 aria-hidden className="h-4 w-4" />
        )}
      </button>
      <span role="status" className="sr-only">
        {copied ? labels.copied : ''}
      </span>
    </div>
  );
}
