'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Link2 } from 'lucide-react';

export interface ShareLabels { share: string; copy: string; copied: string }

/** Share links (LinkedIn, X, Facebook, WhatsApp, Bluesky, Mastodon, email) plus a copy-link button. */
export function ShareBar({ url, title, labels }: { url: string; title: string; labels: ShareLabels }) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const u = encodeURIComponent(url), t = encodeURIComponent(title), both = encodeURIComponent(`${title} ${url}`);
  const a = 'rounded-lg border border-line bg-white px-3 py-1.5 text-sm font-medium hover:border-brand hover:text-brand-text';
  const ext = { target: '_blank', rel: 'noopener noreferrer' } as const;
  const copy = async () => {
    try { await navigator.clipboard.writeText(url); } catch {
      const i = document.createElement('input'); i.value = url; document.body.appendChild(i); i.select(); document.execCommand('copy'); i.remove();
    }
    setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 2200);
  };
  return (
    <div className="mt-10 flex flex-wrap items-center gap-2 border-t border-line pt-6">
      <span className="text-sm font-semibold text-navy">{labels.share}:</span>
      <a className={a} {...ext} href={`https://www.linkedin.com/sharing/share-offsite/?url=${u}`}>LinkedIn</a>
      <a className={a} {...ext} href={`https://twitter.com/intent/tweet?url=${u}&text=${t}`}>X</a>
      <a className={a} {...ext} href={`https://bsky.app/intent/compose?text=${both}`}>Bluesky</a>
      <a className={a} {...ext} href={`https://mastodon.social/share?text=${both}`}>Mastodon</a>
      <a className={a} {...ext} href={`https://www.facebook.com/sharer/sharer.php?u=${u}`}>Facebook</a>
      <a className={a} {...ext} href={`https://api.whatsapp.com/send?text=${both}`}>WhatsApp</a>
      <a className={a} href={`mailto:?subject=${t}&body=${u}`}>Email</a>
      <button type="button" onClick={copy} className={`${a} inline-flex items-center gap-1.5`}>
        {copied ? <Check aria-hidden className="h-4 w-4 text-brand-text" /> : <Link2 aria-hidden className="h-4 w-4" />}{copied ? labels.copied : labels.copy}
      </button>
      <span role="status" className="sr-only">{copied ? labels.copied : ''}</span>
    </div>
  );
}
