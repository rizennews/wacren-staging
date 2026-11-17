'use client';

import { useEffect, useRef, useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone, X } from 'lucide-react';
import { cx } from './ui';

export interface ContactData { email?: string; phone?: string; whatsapp?: string; address?: string }
export interface ContactLabels { open: string; close: string; title: string; email: string; call: string; whatsapp: string; visit: string }

const digits = (s: string) => s.replace(/[^\d]/g, '');

/** Floating contact button (bottom-left). The details are edited in the admin: Settings -> Contact details. */
export function ContactButton({ contact, labels }: { contact: ContactData; labels: ContactLabels }) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener('mousedown', onDown); document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);

  const rows = [
    contact.email && { href: `mailto:${contact.email}`, icon: Mail, label: labels.email, text: contact.email, ext: false },
    contact.phone && { href: `tel:+${digits(contact.phone)}`, icon: Phone, label: labels.call, text: contact.phone, ext: false },
    contact.whatsapp && { href: `https://wa.me/${digits(contact.whatsapp)}`, icon: MessageCircle, label: labels.whatsapp, text: contact.whatsapp, ext: true },
    contact.address && { href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(contact.address)}`, icon: MapPin, label: labels.visit, text: contact.address, ext: true },
  ].filter(Boolean) as { href: string; icon: typeof Mail; label: string; text: string; ext: boolean }[];
  if (!rows.length) return null;

  return (
    <div ref={root} className="fixed bottom-5 left-5 z-40 flex flex-col items-start gap-3">
      {open && (
        <div id="contact-panel" role="group" aria-label={labels.title} className="w-72 max-w-[calc(100vw-2.5rem)] space-y-1 rounded-2xl border border-line bg-white p-3 shadow-2xl">
          <p className="px-2 pb-1 pt-0.5 text-sm font-bold text-navy">{labels.title}</p>
          {rows.map((r) => (
            <a key={r.label} href={r.href} {...(r.ext ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="flex items-start gap-3 rounded-xl p-2 transition hover:bg-sky">
              <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white"><r.icon aria-hidden className="h-4.5 w-4.5" /></span>
              <span className="min-w-0"><span className="block text-xs font-semibold uppercase tracking-wide text-muted">{r.label}</span><span className="block break-words text-sm font-medium text-navy">{r.text}</span></span>
            </a>
          ))}
        </div>
      )}
      <button ref={trigger} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="contact-panel" aria-label={open ? labels.close : labels.open} title={open ? labels.close : labels.open}
        className={cx('flex h-12 w-12 items-center justify-center rounded-full bg-brand text-white shadow-lg transition hover:scale-105 hover:bg-brand-dark', open && 'bg-navy')}>
        {open ? <X aria-hidden className="h-5 w-5" /> : <MessageCircle aria-hidden className="h-5 w-5" />}
      </button>
    </div>
  );
}
