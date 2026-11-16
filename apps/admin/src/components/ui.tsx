'use client';

import { useEffect, useRef, type ReactNode } from 'react';
import * as Lucide from 'lucide-react';
import { Button, cn } from 'steadymeet-ui';

export function Icon({ name, className }: { name: string; className?: string }) {
  const C = (Lucide as any)[name] as React.ComponentType<{ className?: string }> | undefined;
  return C ? <C className={cn('h-4 w-4 shrink-0', className)} /> : <span className="h-4 w-4" />;
}

export function PageHeader({ title, description, actions }: { title: ReactNode; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="truncate text-2xl font-semibold tracking-tight">{title}</h1>
        {description && <p className="mt-1 max-w-2xl text-sm text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-xl border border-line bg-panel', className)}>{children}</div>;
}

const STATUS: Record<string, string> = {
  PUBLISHED: 'bg-success-bg text-success-text',
  DRAFT: 'bg-inset text-muted',
  SCHEDULED: 'bg-warning-bg text-warning-text',
  ARCHIVED: 'bg-danger-bg text-danger-text',
};
export function StatusBadge({ value }: { value?: string }) {
  if (!value) return null;
  return <span className={cn('inline-flex rounded-full px-2 py-0.5 text-xs font-medium', STATUS[value] ?? 'bg-inset text-muted')}>{value.charAt(0) + value.slice(1).toLowerCase()}</span>;
}
export function Pill({ children, tone = 'muted' }: { children: ReactNode; tone?: 'muted' | 'ok' | 'warn' }) {
  const t = tone === 'ok' ? 'bg-success-bg text-success-text' : tone === 'warn' ? 'bg-warning-bg text-warning-text' : 'bg-inset text-muted';
  return <span className={cn('inline-flex rounded-md px-1.5 py-0.5 text-xs font-medium uppercase tracking-wide', t)}>{children}</span>;
}

export function Alert({ children, tone = 'danger' }: { children: ReactNode; tone?: 'danger' | 'warning' | 'info' }) {
  const t = tone === 'danger' ? 'bg-danger-bg text-danger-text' : tone === 'warning' ? 'bg-warning-bg text-warning-text' : 'bg-inset text-ink';
  return <div role={tone === 'danger' ? 'alert' : 'status'} className={cn('rounded-lg px-3 py-2 text-sm', t)}>{children}</div>;
}

export function Modal({ open, onClose, title, children, wide, footer }: { open: boolean; onClose: () => void; title: ReactNode; children: ReactNode; wide?: boolean; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => { if (e.target === ref.current) onClose(); }}
      className={cn('m-auto max-h-[90vh] w-[calc(100%-2rem)] overflow-hidden rounded-xl border border-line bg-panel p-0 text-ink shadow-xl backdrop:bg-black/40', wide ? 'max-w-5xl' : 'max-w-md')}
    >
      {open && (
        <div className="flex max-h-[90vh] flex-col">
          <div className="flex items-center justify-between border-b border-line px-5 py-3">
            <h2 className="text-base font-semibold">{title}</h2>
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close"><Icon name="X" /></Button>
          </div>
          <div className="overflow-y-auto p-5">{children}</div>
          {footer && <div className="flex justify-end gap-2 border-t border-line px-5 py-3">{footer}</div>}
        </div>
      )}
    </dialog>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = 'Delete', busy, onConfirm, onClose }: {
  open: boolean; title: string; message: ReactNode; confirmLabel?: string; busy?: boolean; onConfirm: () => void; onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title} footer={<>
      <Button variant="secondary" onClick={onClose}>Cancel</Button>
      <Button variant="danger" onClick={onConfirm} disabled={busy}>{busy ? 'Working…' : confirmLabel}</Button>
    </>}>
      <p className="text-sm text-muted">{message}</p>
    </Modal>
  );
}

export function FieldWrap({ label, required, help, error, children, htmlFor }: { label: ReactNode; required?: boolean; help?: ReactNode; error?: string; children: ReactNode; htmlFor?: string }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-sm font-medium">
        {label}{required && <span className="ml-0.5 text-danger" aria-hidden>*</span>}
      </label>
      {children}
      {error ? <p className="text-xs text-danger-text">{error}</p> : help ? <p className="text-xs text-muted">{help}</p> : null}
    </div>
  );
}
