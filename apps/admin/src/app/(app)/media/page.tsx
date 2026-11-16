'use client';

import { MediaLibrary } from '@/components/MediaLibrary';
import { PageHeader } from '@/components/ui';

export default function MediaPage() {
  return (
    <div>
      <PageHeader title="Media library" description="Images and documents used across the site. Click a file to edit or delete it; drop files anywhere here to upload." />
      <MediaLibrary />
    </div>
  );
}
