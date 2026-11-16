'use client';

import { useParams } from 'next/navigation';
import { ResourceForm } from '@/components/ResourceForm';

export default function EditPage() {
  const { resource, id } = useParams<{ resource: string; id: string }>();
  return <ResourceForm key={`${resource}/${id}`} resource={resource} id={id} />;
}
