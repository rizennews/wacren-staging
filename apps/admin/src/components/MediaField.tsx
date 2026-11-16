'use client';

import { useEffect, useState } from 'react';
import { Button } from 'steadymeet-ui';
import { getMedia, isImage, MediaLibrary, Thumb, type MediaItem } from './MediaLibrary';
import { Icon, Modal } from './ui';

export function MediaPickerModal({ open, onClose, onPick, imagesOnly }: { open: boolean; onClose: () => void; onPick: (m: MediaItem) => void; imagesOnly?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} title={imagesOnly ? 'Choose an image' : 'Choose a file'} wide>
      <MediaLibrary imagesOnly={imagesOnly} onPick={(m) => { onPick(m); onClose(); }} />
    </Modal>
  );
}

export function MediaField({ value, onChange, imagesOnly }: { value: string | null | undefined; onChange: (id: string | null) => void; imagesOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  const [item, setItem] = useState<MediaItem | null>(null);
  const [missing, setMissing] = useState(false);

  useEffect(() => {
    let live = true;
    setMissing(false);
    if (!value) { setItem(null); return; }
    getMedia(value).then((m) => { if (!live) return; setItem(m); setMissing(!m); });
    return () => { live = false; };
  }, [value]);

  return (
    <div className="space-y-2">
      {value && item ? (
        <div className="overflow-hidden rounded-lg border border-line">
          <div className="aspect-video bg-inset">{isImage(item) ? <img src={item.url} alt={item.alt ?? ''} className="h-full w-full object-contain" /> : <Thumb m={item} />}</div>
          <p className="truncate px-2 py-1.5 text-xs text-muted">{item.alt || item.key.split('/').pop()}</p>
        </div>
      ) : value && missing ? (
        <p className="rounded-lg bg-warning-bg px-3 py-2 text-xs text-warning-text">The linked file no longer exists.</p>
      ) : value ? (
        <div className="aspect-video animate-pulse rounded-lg bg-inset" />
      ) : (
        <div className="flex aspect-video items-center justify-center rounded-lg border border-dashed border-line text-muted"><Icon name="ImagePlus" className="h-6 w-6" /></div>
      )}
      <div className="flex gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={() => setOpen(true)}>{value ? 'Replace' : 'Choose'}</Button>
        {value && <Button type="button" variant="ghost" size="sm" onClick={() => onChange(null)}>Remove</Button>}
      </div>
      <MediaPickerModal open={open} onClose={() => setOpen(false)} imagesOnly={imagesOnly} onPick={(m) => onChange(m.id)} />
    </div>
  );
}
