'use client';

import { useEffect, useState } from 'react';
import { Input, Select, Switch, Textarea } from 'steadymeet-ui';
import { api, type Page } from '@/lib/api';
import { LOCALES, type FieldDef, type Option } from '@/lib/resources';
import { MediaField } from './MediaField';
import { RichText } from './RichText';
import { TagsInput } from './TagsInput';
import { FieldWrap } from './ui';

const NONE = '__none__';

export function SelectField({ id, value, onChange, options, disabled, allowEmpty }: { id?: string; value: string; onChange: (v: string) => void; options: Option[]; disabled?: boolean; allowEmpty?: boolean }) {
  // Radix items cannot have an empty value, so "none" is a sentinel
  const opts = options.map((o) => (o.value === '' ? { ...o, value: NONE } : o));
  if (allowEmpty && !opts.some((o) => o.value === NONE)) opts.unshift({ value: NONE, label: '— None —' });
  return <Select id={id} value={value === '' ? NONE : value} onChange={(v) => onChange(v === NONE ? '' : v)} options={opts} disabled={disabled} />;
}

const optionCache = new Map<string, Promise<any[]>>();
function useRows(resource: string) {
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => {
    if (!optionCache.has(resource)) optionCache.set(resource, api<Page>(`admin/${resource}?limit=200`).then((r) => r.data).catch(() => []));
    optionCache.get(resource)!.then(setRows);
  }, [resource]);
  return rows;
}
export const clearOptionCache = (resource: string) => optionCache.delete(resource);

function RelationField({ def, value, onChange }: { def: FieldDef; value: string; onChange: (v: string) => void }) {
  const rows = useRows(def.relation!.resource);
  const options = rows.map((r) => ({ value: r.id as string, label: def.relation!.label(r) }));
  if (value && !options.some((o) => o.value === value)) options.push({ value, label: '(unknown)' });
  return <SelectField id={def.name} value={value} onChange={onChange} options={options} allowEmpty />;
}

const CUSTOM = '__custom_new__';

/** Dropdown with a custom-entry mode: pick a preset, or "Add new…" and type a new value.
 *  Mode is local state (value alone can't distinguish "empty preset" from "custom in progress"). */
function ComboboxField({ def, value, onChange, common, disabled }: { def: FieldDef; value: any; onChange: (v: any) => void; common: any; disabled?: boolean }) {
  const opts = def.options ?? [];
  const isKnown = opts.some((o) => o.value === value);
  const [custom, setCustom] = useState<boolean>(() => !!value && !isKnown);
  const selValue = custom ? CUSTOM : isKnown ? value : '';
  return (
    <FieldWrap {...common}>
      <div className="space-y-2">
        <SelectField
          id={def.name}
          value={selValue}
          onChange={(v) => {
            if (v === CUSTOM) { setCustom(true); onChange(''); }
            else { setCustom(false); onChange(v); }
          }}
          options={[...opts, { value: CUSTOM, label: 'Add new…' }]}
          disabled={disabled}
          allowEmpty
        />
        {custom && (
          <Input
            aria-label={`${def.label} (new value)`}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="New category name"
            autoFocus
          />
        )}
      </div>
    </FieldWrap>
  );
}

export function FieldRenderer({ def, value, onChange, error, locked }: { def: FieldDef; value: any; onChange: (v: any) => void; error?: string; locked?: boolean }) {
  const common = { label: def.label, required: def.required, help: def.help, error, htmlFor: def.name };
  const disabled = def.readOnly || locked;

  switch (def.type) {
    case 'boolean':
      return <div><Switch checked={!!value} onChange={onChange} label={def.label} disabled={def.readOnly} /></div>;

    case 'select':
      return <FieldWrap {...common}><SelectField id={def.name} value={value ?? ''} onChange={onChange} options={def.options ?? []} disabled={disabled} /></FieldWrap>;

    case 'combobox':
      return <ComboboxField def={def} value={value} onChange={onChange} common={common} disabled={disabled} />;

    case 'multiselect':
      return (
        <FieldWrap {...{ ...common, htmlFor: undefined }}>
          <div className="space-y-1.5" role="group" aria-label={def.label}>
            {(def.options ?? []).map((o) => (
              <label key={o.value} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={Array.isArray(value) && value.includes(o.value)}
                  disabled={disabled}
                  onChange={(e) =>
                    onChange(
                      e.target.checked
                        ? [...(Array.isArray(value) ? value : []), o.value]
                        : (Array.isArray(value) ? value : []).filter((v) => v !== o.value),
                    )
                  }
                />
                {o.label}
              </label>
            ))}
          </div>
        </FieldWrap>
      );

    case 'relation':
      return <FieldWrap {...common}><RelationField def={def} value={value ?? ''} onChange={onChange} /></FieldWrap>;

    case 'media':
      return <FieldWrap {...{ ...common, htmlFor: undefined }}><MediaField value={value} onChange={onChange} imagesOnly={def.imagesOnly} /></FieldWrap>;

    case 'tags':
      return <FieldWrap {...{ ...common, htmlFor: undefined }}><TagsInput value={value ?? []} onChange={onChange} /></FieldWrap>;

    case 'richtext':
      return <FieldWrap {...{ ...common, htmlFor: undefined }}><RichText value={value ?? ''} onChange={onChange} /></FieldWrap>;

    case 'pagebody':
      return <FieldWrap {...{ ...common, htmlFor: undefined }}><RichText value={value ?? ''} onChange={onChange} defaultMode="html" warnLayout /></FieldWrap>;

    case 'textarea':
      return <FieldWrap {...common}><Textarea id={def.name} value={value ?? ''} onChange={(e) => onChange(e.target.value)} rows={def.readOnly ? 8 : 3} readOnly={def.readOnly} placeholder={def.placeholder} /></FieldWrap>;

    case 'i18n':
      return (
        <FieldWrap {...{ ...common, htmlFor: undefined }}>
          <div className="grid gap-2 sm:grid-cols-3">
            {LOCALES.map((l) => (
              <div key={l.key}>
                <span className="mb-1 block text-xs text-muted">{l.name}</span>
                <Input aria-label={`${def.label} (${l.name})`} value={value?.[l.key] ?? ''} onChange={(e) => onChange({ ...(value ?? {}), [l.key]: e.target.value })} />
              </div>
            ))}
          </div>
        </FieldWrap>
      );

    default: {
      const type = def.type === 'datetime' ? 'datetime-local' : def.type === 'date' ? 'date' : def.type === 'number' ? 'number' : def.type === 'password' ? 'password' : def.type === 'email' ? 'email' : def.type === 'url' ? 'url' : 'text';
      return (
        <FieldWrap {...common}>
          <Input
            id={def.name} type={type} value={value ?? ''} onChange={(e) => onChange(e.target.value)}
            readOnly={def.readOnly} disabled={locked} placeholder={def.placeholder}
            autoComplete={def.type === 'password' ? 'new-password' : undefined}
          />
        </FieldWrap>
      );
    }
  }
}
