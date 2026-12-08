'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { SecretariatGrid, type SecretariatMember } from './SecretariatGrid';
import { cx } from './ui';

export function GovernanceTabs({
  currentBoard,
  pastBoard,
  currentLabel,
  pastLabel,
  initialTab = 'current',
}: {
  currentBoard: SecretariatMember[];
  pastBoard: SecretariatMember[];
  currentLabel: string;
  pastLabel: string;
  initialTab?: 'current' | 'past';
}) {
  const [tab, setTab] = useState<'current' | 'past'>(initialTab);
  const members = tab === 'current' ? currentBoard : pastBoard;

  const tabs: { key: 'current' | 'past'; label: string; count: number }[] = [
    { key: 'current', label: currentLabel, count: currentBoard.length },
    { key: 'past', label: pastLabel, count: pastBoard.length },
  ];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Board of Directors"
        className="mb-10 flex flex-wrap items-center gap-2 border-b border-line pb-5"
      >
        {tabs.map((t) => {
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.key)}
              className={cx(
                'relative inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors',
                active
                  ? 'text-white'
                  : 'text-muted hover:bg-ice hover:text-navy',
              )}
            >
              {active && (
                <motion.span
                  layoutId="governance-tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                  className="absolute inset-0 rounded-full bg-navy"
                />
              )}
              <span className="relative z-10">{t.label}</span>
              <span
                className={cx(
                  'relative z-10 font-mono text-xs',
                  active ? 'text-white/75' : 'text-muted',
                )}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      <SecretariatGrid members={members} />
    </div>
  );
}
