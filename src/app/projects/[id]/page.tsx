import type { Metadata } from 'next';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { Github, ExternalLink } from 'lucide-react';
import { Section, GlassCard } from '@/components/ui';
import { getProject } from '@/lib/data';
import { splitList } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const project = await getProject((await params).id);
  return { title: project?.name ?? 'Project', description: project?.description ?? undefined };
}

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const p = await getProject((await params).id);
  if (!p) notFound();
  return (
    <Section title={p.name} subtitle={p.category ?? undefined}>
      <GlassCard>
        {p.image_url && (
          <Image src={p.image_url} alt={p.name} width={1200} height={675}
            className="mb-6 aspect-video w-full rounded-2xl object-cover" />
        )}
        <p className="whitespace-pre-line text-slate-600 dark:text-slate-300">{p.description}</p>
        <div className="mt-5 flex flex-wrap gap-2">
          {splitList(p.tech_stack).map((t) => (
            <span key={t} className="rounded-full bg-electric-500/10 px-3 py-1 text-sm">{t}</span>
          ))}
        </div>
        <div className="mt-6 flex gap-5 font-semibold">
          {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-electric-500 hover:underline"><Github size={16} /> GitHub</a>}
          {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-electric-500 hover:underline"><ExternalLink size={16} /> Live demo</a>}
        </div>
      </GlassCard>
    </Section>
  );
}
