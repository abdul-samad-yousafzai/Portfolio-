'use client';
import { useMemo, useState } from 'react';
import Link from 'next/link';
import { Search, ExternalLink } from 'lucide-react';
import { GlassCard, StatusBadge, EmptyState } from './ui';
import type { Publication } from '@/lib/types';
import { yearOf } from '@/lib/utils';

const STATUSES = ['All', 'Published', 'Accepted', 'Under Review', 'Submitted', 'In Preparation'];

export default function PublicationsExplorer({ publications }: { publications: Publication[] }) {
  const [status, setStatus] = useState('All');
  const [year, setYear] = useState('All');
  const [query, setQuery] = useState('');
  const years = useMemo(() => ['All', ...Array.from(new Set(
    publications.map((p) => yearOf(p.publication_date ?? p.acceptance_date ?? p.submission_date))
      .filter(Boolean) as number[])).sort((a, b) => b - a).map(String)], [publications]);

  const filtered = publications.filter((p) => {
    if (status !== 'All' && p.status !== status) return false;
    const y = yearOf(p.publication_date ?? p.acceptance_date ?? p.submission_date);
    if (year !== 'All' && String(y) !== year) return false;
    const q = query.toLowerCase();
    return !q || [p.title, p.authors, p.journal, p.keywords, p.doi]
      .some((v) => v?.toLowerCase().includes(q));
  });

  const counts = STATUSES.slice(1).map((s) =>
    [s, publications.filter((p) => p.status === s).length] as const);

  return (
    <div>
      <div className="mb-6 flex flex-wrap gap-3 text-sm">
        {counts.map(([s, n]) => (
          <span key={s} className="rounded-full bg-slate-200/70 px-3 py-1 font-medium dark:bg-white/10">
            {s}: {n}
          </span>
        ))}
      </div>
      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <Search size={18} className="absolute left-3 top-3 text-slate-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search title, author, journal, DOI…"
            className="w-full rounded-xl border border-slate-300 bg-white/80 py-2.5 pl-10 pr-3 dark:border-white/15 dark:bg-white/5" />
        </label>
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"
          className="rounded-xl border border-slate-300 bg-white/80 px-3 py-2.5 dark:border-white/15 dark:bg-navy-900">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select value={year} onChange={(e) => setYear(e.target.value)} aria-label="Filter by year"
          className="rounded-xl border border-slate-300 bg-white/80 px-3 py-2.5 dark:border-white/15 dark:bg-navy-900">
          {years.map((y) => <option key={y}>{y}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState text={publications.length === 0
          ? 'No publications yet. Add your published paper (with DOI) in Admin > Publications.'
          : 'No publications match these filters.'} />
      ) : (
        <div className="grid gap-5">
          {filtered.map((p) => (
            <GlassCard key={p.id}>
              <div className="flex flex-wrap items-center gap-3">
                <StatusBadge status={p.status} />
                {p.category && <span className="text-xs font-medium text-slate-500">{p.category}</span>}
                {p.indexing_info && <span className="text-xs font-medium text-slate-500">{p.indexing_info}</span>}
              </div>
              <h3 className="mt-3 text-xl font-bold text-slate-900 dark:text-white">
                <Link href={`/research/${p.slug ?? p.id}`} className="hover:text-electric-500">{p.title}</Link>
              </h3>
              <p className="mt-1 text-slate-600 dark:text-slate-300">{p.authors}</p>
              {p.journal && <p className="italic text-slate-500 dark:text-slate-400">{p.journal}</p>}
              {p.abstract && <p className="mt-3 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{p.abstract}</p>}
              <div className="mt-4 flex flex-wrap gap-4 text-sm font-semibold">
                {p.doi && (
                  <a href={`https://doi.org/${p.doi}`} target="_blank" rel="noreferrer"
                    className="inline-flex items-center gap-1 text-electric-500 hover:underline">
                    DOI: {p.doi} <ExternalLink size={14} />
                  </a>
                )}
                {p.pdf_url && <a href={p.pdf_url} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">PDF</a>}
                {p.external_url && (
                  <a href={p.external_url} target="_blank" rel="noreferrer" className="text-electric-500 hover:underline">Publisher page</a>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
}
