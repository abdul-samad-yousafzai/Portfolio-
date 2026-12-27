import { notFound } from 'next/navigation';
import CrudManager from '@/components/admin/CrudManager';
import { moduleBySlug } from '@/lib/modules';

export const dynamic = 'force-dynamic';

export default async function AdminModulePage({ params }: { params: Promise<{ module: string }> }) {
  const config = moduleBySlug((await params).module);
  if (!config) notFound();
  return (
    <div>
      <h1 className="text-3xl font-bold">{config.label}</h1>
      <p className="mb-6 mt-1 text-slate-500">{config.description}</p>
      <CrudManager config={config} />
    </div>
  );
}
