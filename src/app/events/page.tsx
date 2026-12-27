import type { Metadata } from 'next';
import Image from 'next/image';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import { getEvents } from '@/lib/data';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Events & Leadership' };
export const dynamic = 'force-dynamic';

export default async function EventsPage() {
  const events = await getEvents();
  return (
    <Section title="Events & Leadership">
      {events.length === 0 ? (
        <EmptyState text="Events will appear here once added in Admin > Events." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((e) => (
            <GlassCard key={e.id}>
              {e.photo_url ? (
                <Image src={String(e.photo_url)} alt={String(e.name)} width={640} height={360}
                  className="mb-4 aspect-video w-full rounded-xl object-cover" />
              ) : null}
              <span className="rounded-full bg-electric-500/10 px-3 py-1 text-xs font-semibold">{String(e.role ?? 'Participant')}</span>
              <h3 className="mt-3 font-bold text-slate-900 dark:text-white">{String(e.name)}</h3>
              <p className="text-sm text-slate-500">
                {[e.organizer, formatDate(e.event_date as string)].filter(Boolean).join(' · ')}
              </p>
              {e.description ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{String(e.description)}</p> : null}
              <div className="mt-3 flex gap-4 text-sm font-semibold">
                {e.link_url ? <a href={String(e.link_url)} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">Event link</a> : null}
                {e.certificate_url ? <a href={String(e.certificate_url)} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">Certificate</a> : null}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </Section>
  );
}
