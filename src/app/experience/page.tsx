import type { Metadata } from 'next';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import { getExperiences } from '@/lib/data';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Experience' };
export const dynamic = 'force-dynamic';

export default async function ExperiencePage() {
  const items = await getExperiences();
  return (
    <Section title="Experience & Professional Journey">
      {items.length === 0 ? (
        <EmptyState text="Experience entries will appear here once added in Admin > Experience." />
      ) : (
        <ol className="relative space-y-6 border-l-2 border-electric-500/30 pl-8">
          {items.map((e) => (
            <li key={e.id} className="relative">
              <span className="absolute -left-[41px] top-6 h-4 w-4 rounded-full bg-electric-500 shadow-glow" />
              <GlassCard>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{String(e.position)}</h3>
                <p className="font-medium text-electric-500">{String(e.organization)}</p>
                <p className="text-sm text-slate-500">
                  {formatDate(e.start_date as string)} — {e.end_date ? formatDate(e.end_date as string) : 'Present'}
                  {e.location ? ` · ${String(e.location)}` : ''}
                </p>
                {e.description ? <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">{String(e.description)}</p> : null}
                {e.document_url ? (
                  <a href={String(e.document_url)} target="_blank" rel="noreferrer"
                    className="mt-3 inline-block font-semibold text-electric-500 hover:underline">Supporting document</a>
                ) : null}
              </GlassCard>
            </li>
          ))}
        </ol>
      )}
    </Section>
  );
}
