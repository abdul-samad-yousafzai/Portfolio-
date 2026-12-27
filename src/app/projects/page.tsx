import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { Github, ExternalLink } from 'lucide-react';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import { getProjects } from '@/lib/data';
import { splitList } from '@/lib/utils';

export const metadata: Metadata = { title: 'Projects' };
export const dynamic = 'force-dynamic';

export default async function ProjectsPage() {
  const projects = await getProjects();
  return (
    <Section title="Projects" subtitle="Software and research projects.">
      {projects.length === 0 ? (
        <EmptyState text="Projects will appear here once added in Admin > Projects." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((p) => (
            <GlassCard key={p.id} className="flex flex-col">
              {p.image_url && (
                <Image src={p.image_url} alt={p.name} width={640} height={360}
                  className="mb-4 aspect-video w-full rounded-xl object-cover" />
              )}
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{p.name}</h3>
                {p.status && <span className="rounded-full bg-electric-500/10 px-2.5 py-1 text-xs font-semibold">{p.status}</span>}
              </div>
              <p className="mt-2 flex-1 text-sm text-slate-600 dark:text-slate-300">{p.description}</p>
              <div className="mt-3 flex flex-wrap gap-2">
                {splitList(p.tech_stack).map((t) => (
                  <span key={t} className="rounded-full bg-slate-200/70 px-2.5 py-1 text-xs dark:bg-white/10">{t}</span>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-sm font-semibold">
                <Link href={`/projects/${p.slug ?? p.id}`} className="text-electric-500 hover:underline">Details</Link>
                {p.github_url && <a href={p.github_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-electric-500 hover:underline"><Github size={15} /> GitHub</a>}
                {p.live_url && <a href={p.live_url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-electric-500 hover:underline"><ExternalLink size={15} /> Live demo</a>}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </Section>
  );
}
