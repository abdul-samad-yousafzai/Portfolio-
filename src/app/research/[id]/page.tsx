import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ExternalLink, FileText } from 'lucide-react';
import { Section, GlassCard, StatusBadge } from '@/components/ui';
import { getPublication } from '@/lib/data';
import { formatDate, splitList } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const pub = await getPublication((await params).id);
  return { title: pub?.title ?? 'Publication', description: pub?.abstract ?? undefined };
}

export default async function PublicationPage({ params }: { params: Promise<{ id: string }> }) {
  const pub = await getPublication((await params).id);
  if (!pub) notFound();
  const schema = {
    '@context': 'https://schema.org', '@type': 'ScholarlyArticle', headline: pub.title,
    author: splitList(pub.authors).map((name) => ({ '@type': 'Person', name })),
    ...(pub.doi ? { identifier: `https://doi.org/${pub.doi}` } : {}),
    ...(pub.publication_date ? { datePublished: pub.publication_date } : {}),
    ...(pub.journal ? { isPartOf: { '@type': 'Periodical', name: pub.journal,
      ...(pub.volume ? { volumeNumber: String(pub.volume) } : {}),
      ...(pub.issue ? { issueNumber: String(pub.issue) } : {}) } } : {}),
    ...(pub.pages ? { pagination: pub.pages } : {}),
    ...(pub.publisher ? { publisher: { '@type': 'Organization', name: pub.publisher } } : {}),
  };
  const rows: [string, string | null | undefined][] = [
    ['Status', pub.status], ['Journal', pub.journal],
    ['Volume', pub.volume != null ? String(pub.volume) : null],
    ['Issue', pub.issue != null ? String(pub.issue) : null],
    ['Pages / Article', pub.pages], ['Publisher', pub.publisher],
    ['Indexing', pub.indexing_info],
    ['Category', pub.category], ['Submitted', formatDate(pub.submission_date)],
    ['Accepted', formatDate(pub.acceptance_date)], ['Published', formatDate(pub.publication_date)],
  ];
  return (
    <Section title={pub.title}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <GlassCard>
        <StatusBadge status={pub.status} />
        <p className="mt-4 text-lg text-slate-700 dark:text-slate-200">{pub.authors}</p>
        <dl className="mt-6 grid gap-3 sm:grid-cols-2">
          {rows.filter(([, v]) => v).map(([k, v]) => (
            <div key={k}><dt className="text-sm font-semibold text-slate-500">{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        {pub.abstract && (
          <><h3 className="mt-8 text-lg font-bold">Abstract</h3>
          <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">{pub.abstract}</p></>
        )}
        {pub.keywords && (
          <div className="mt-6 flex flex-wrap gap-2">
            {splitList(pub.keywords).map((k) => (
              <span key={k} className="rounded-full bg-electric-500/10 px-3 py-1 text-sm">{k}</span>
            ))}
          </div>
        )}
        <div className="mt-8 flex flex-wrap gap-4 font-semibold">
          {pub.doi && (
            <a href={`https://doi.org/${pub.doi}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1 text-electric-500 hover:underline">
              DOI: {pub.doi} <ExternalLink size={15} /></a>
          )}
          {pub.pdf_url && (
            <a href={pub.pdf_url} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1 text-electric-500 hover:underline">
              <FileText size={15} /> Download PDF</a>
          )}
          {pub.external_url && (
            <a href={pub.external_url} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">
              Publisher page</a>
          )}
        </div>
      </GlassCard>
    </Section>
  );
}
