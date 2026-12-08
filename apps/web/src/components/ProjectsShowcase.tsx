'use client';

import Link from 'next/link';
import { Plus } from 'lucide-react';
import { motion } from 'framer-motion';

export type ProjectItem = {
  id: string;
  title: string;
  summary: string;
  highlights?: string[];
  href: string;
  image?: string | null;
};

export function ProjectsShowcase({
  items,
}: {
  items: ProjectItem[];
  readMore?: string;
}) {
  const visible = items.slice(0, 4);
  if (!visible.length) return null;

  return (
    <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
      {visible.map((p, idx) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: 0.45,
            delay: idx * 0.05,
            ease: [0.16, 1, 0.3, 1],
          }}
        >
          <Link href={p.href} className="group block focus:outline-none">
            <div className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-2xl border border-line/80 bg-white p-8 transition-colors group-hover:border-brand/40 sm:p-10">
              {p.image && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  src={p.image}
                  alt={p.title}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain transition duration-500 ease-out group-hover:scale-105"
                />
              )}
              <span
                aria-hidden
                className="absolute bottom-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full border border-line bg-white text-navy shadow-sm transition duration-300 group-hover:scale-110 group-hover:border-navy group-hover:bg-navy group-hover:text-white"
              >
                <Plus aria-hidden className="h-4 w-4 stroke-[2.25]" />
              </span>
            </div>

            <h3 className="mt-4 text-lg font-bold tracking-tight text-navy transition-colors group-hover:text-brand-text sm:text-xl">
              {p.title}
            </h3>
            <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted">
              {p.summary}
            </p>
          </Link>
        </motion.div>
      ))}
    </div>
  );
}
