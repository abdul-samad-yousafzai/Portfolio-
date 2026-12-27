import type { Metadata } from 'next';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import { getCourses, getCertificates } from '@/lib/data';
import { formatDate } from '@/lib/utils';
import type { Row } from '@/lib/types';

export const metadata: Metadata = { title: 'Courses & Certifications' };
export const dynamic = 'force-dynamic';

function Card({ item, orgField, dateField, fileField }: {
  item: Row; orgField: string; dateField: string; fileField: string;
}) {
  return (
    <GlassCard>
      <h3 className="font-bold text-slate-900 dark:text-white">{String(item.title)}</h3>
      {item[orgField] ? <p className="text-electric-500">{String(item[orgField])}</p> : null}
      {item[dateField] ? <p className="text-sm text-slate-500">{formatDate(item[dateField] as string)}</p> : null}
      {item.description ? <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{String(item.description)}</p> : null}
      <div className="mt-3 flex gap-4 text-sm font-semibold">
        {item[fileField] ? <a href={String(item[fileField])} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">Certificate</a> : null}
        {item.credential_url ? <a href={String(item.credential_url)} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">Verify credential</a> : null}
      </div>
    </GlassCard>
  );
}

export default async function CoursesPage() {
  const [courses, certificates] = await Promise.all([getCourses(), getCertificates()]);
  return (
    <Section title="Courses & Certifications">
      <h3 className="text-2xl font-bold">Courses & Training</h3>
      <div className="mt-5">
        {courses.length === 0
          ? <EmptyState text="Courses will appear here once added in Admin > Courses." />
          : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((c) => <Card key={c.id} item={c} orgField="provider" dateField="completion_date" fileField="certificate_url" />)}
            </div>}
      </div>
      <h3 className="mt-12 text-2xl font-bold">Certifications</h3>
      <div className="mt-5">
        {certificates.length === 0
          ? <EmptyState text="Certifications will appear here once added in Admin > Certifications." />
          : <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {certificates.map((c) => <Card key={c.id} item={c} orgField="issuer" dateField="issue_date" fileField="file_url" />)}
            </div>}
      </div>
    </Section>
  );
}
