import type { Metadata } from 'next';
import { Section } from '@/components/ui';
import PublicationsExplorer from '@/components/PublicationsExplorer';
import { getPublications } from '@/lib/data';

export const metadata: Metadata = { title: 'Research & Publications' };
export const dynamic = 'force-dynamic';

export default async function ResearchPage() {
  const publications = await getPublications();
  return (
    <Section title="Research & Publications"
      subtitle="Every paper is labelled with its exact status — published, accepted, under review, submitted or in preparation.">
      <PublicationsExplorer publications={publications} />
    </Section>
  );
}
