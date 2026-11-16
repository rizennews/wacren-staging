'use client';

import { useState } from 'react';
import { Icon } from './ui';

export interface TagValue { name: string; slug?: string }

export function TagsInput({ value, onChange }: { value: TagValue[]; onChange: (v: TagValue[]) => void }) {
  const [text, setText] = useState('');
  const add = (raw: string) => {
    const name = raw.trim().replace(/,$/, '').trim();
    if (!name) return;
    if (value.some((t) => t.name.toLowerCase() === name.toLowerCase())) { setText(''); return; }
    onChange([...value, { name }]);
    setText('');
  };
  return (
    <div className="rounded-lg border border-line bg-panel p-2 focus-within:outline-2 focus-within:outline-brand">
      <div className="flex flex-wrap gap-1.5">
        {value.map((t) => (
          <span key={t.name} className="inline-flex items-center gap-1 rounded-md bg-inset px-2 py-0.5 text-sm">
            {t.name}
            <button type="button" aria-label={`Remove ${t.name}`} onClick={() => onChange(value.filter((x) => x.name !== t.name))} className="text-muted hover:text-ink"><Icon name="X" className="h-3 w-3" /></button>
          </span>
        ))}
        <input
          value={text}
          onChange={(e) => (e.target.value.endsWith(',') ? add(e.target.value) : setText(e.target.value))}
          onKeyDown={(e) => {
            if (e.key === 'Enter') { e.preventDefault(); add(text); }
            else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1));
          }}
          onBlur={() => add(text)}
          placeholder={value.length ? '' : 'Type a tag, press Enter'}
          aria-label="Add tag"
          className="min-w-24 flex-1 bg-transparent px-1 py-0.5 text-sm outline-none"
        />
      </div>
    </div>
  );
}
