'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { cleanHtml } from './ui';

export interface SecretariatMember {
  id: string;
  name: string;
  position: string;
  photo?: string | null;
  bioHtml?: string;
}

function MemberPhoto({
  photo,
  name,
  fit = 'cover',
  className = '',
}: {
  photo?: string | null;
  name: string;
  fit?: 'cover' | 'contain';
  className?: string;
}) {
  if (photo) {
    return (
      /* eslint-disable-next-line @next/next/no-img-element */
      <img
        src={photo}
        alt={name}
        loading="lazy"
        decoding="async"
        className={`h-full w-full ${fit === 'contain' ? 'object-contain' : 'object-cover object-[50%_20%]'} ${className}`}
      />
    );
  }
  return (
    <div className="flex h-full w-full items-center justify-center bg-sky/70 p-8 dark:bg-[#0f1d2b]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/wacren-logo.png"
        alt={name}
        className="h-16 w-auto object-contain opacity-90 sm:h-20"
      />
    </div>
  );
}

export function SecretariatGrid({ members }: { members: SecretariatMember[] }) {
  const [selected, setSelected] = useState<SecretariatMember | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selected]);

  if (!members.length) return null;

  return (
    <>
      <div className="grid border-l border-t border-line sm:grid-cols-2 lg:grid-cols-3">
        {members.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setSelected(m)}
            className="group relative flex flex-col border-b border-r border-line bg-white text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand dark:bg-[#0f1d2b]"
          >
            <div className="relative aspect-square w-full overflow-hidden bg-ice">
              <MemberPhoto
                photo={m.photo}
                name={m.name}
                className="transition duration-500 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 flex items-end justify-center bg-gradient-to-t from-[#002642]/80 via-[#002642]/20 to-transparent pb-5 opacity-0 transition duration-300 group-hover:opacity-100"
              >
                <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-white">
                  Read full bio
                </span>
              </div>
            </div>

            <div className="p-5 sm:p-6">
              <h2 className="text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-xl">
                {m.name}
              </h2>
              {m.position && (
                <p className="mt-1 font-mono text-[11px] font-medium uppercase tracking-wider text-muted">
                  {m.position}
                </p>
              )}
            </div>
          </button>
        ))}
      </div>

      {/* Right-side Slide-over Bio Drawer */}
      <AnimatePresence>
        {selected && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="bio-drawer-name"
            className="fixed inset-0 z-50 flex justify-end"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.25 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 bg-[#002642]/55 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-white shadow-2xl [scrollbar-width:none] [&::-webkit-scrollbar]:hidden dark:bg-[#0f1d2b]"
            >
              <div className="flex items-center justify-end border-b border-line px-5 py-2.5">
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close bio"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-muted transition hover:bg-ice hover:text-navy"
                >
                  <X aria-hidden className="h-5 w-5" />
                </button>
              </div>

              <div className="px-6 pt-4 sm:px-8">
                <div className="relative h-64 w-full shrink-0 overflow-hidden bg-ice sm:h-72">
                  {selected.photo && (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={selected.photo}
                      alt=""
                      aria-hidden
                      className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-75 blur-2xl"
                    />
                  )}
                  <div className="relative z-10 h-full w-full">
                    <MemberPhoto photo={selected.photo} name={selected.name} fit="contain" />
                  </div>
                </div>
              </div>

              <div className="px-6 py-5 sm:px-8 sm:py-6">
                <h2
                  id="bio-drawer-name"
                  className="text-2xl font-bold tracking-tight text-navy sm:text-3xl"
                >
                  {selected.name}
                </h2>
                {selected.position && (
                  <p className="mt-1 font-mono text-xs font-semibold uppercase tracking-wider text-brand-text">
                    {selected.position}
                  </p>
                )}

                {selected.bioHtml ? (
                  <div
                    className="prose prose-slate mt-5 max-w-none space-y-4 text-sm leading-relaxed text-muted"
                    dangerouslySetInnerHTML={{ __html: cleanHtml(selected.bioHtml) }}
                  />
                ) : (
                  <p className="mt-6 text-sm leading-relaxed text-muted">
                    Member of the WACREN Secretariat supporting regional research and education networking across West and Central Africa.
                  </p>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
