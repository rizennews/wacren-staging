'use client';

import { useParams } from 'next/navigation';
import { ResourceList } from '@/components/ResourceList';

export default function ListPage() {
  const { resource } = useParams<{ resource: string }>();
  return <ResourceList resource={resource} />;
}
