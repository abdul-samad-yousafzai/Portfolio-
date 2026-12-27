import Link from 'next/link';
import type { ReactNode } from 'react';

export function Section({ title, subtitle, children }: {
  title: string; subtitle?: string; children: ReactNode;
}) {
  return (
    <section className="mx-auto w-full max-w-6xl px-5 py-14">
      <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h2>
      {subtitle && <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-300">{subtitle}</p>}
      <div className="mt-8">{children}</div>
    </section>
  );
}

export function GlassCard({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border border-slate-200/70 bg-white/70 p-6 shadow-sm backdrop-blur
      transition hover:shadow-glow dark:border-white/10 dark:bg-white/5 ${className}`}>
      {children}
    </div>
  );
}

export function EmptyState({ text }: { text: string }) {
  return (
    <GlassCard className="text-center text-slate-500 dark:text-slate-400">{text}</GlassCard>
  );
}

export const statusStyles: Record<string, string> = {
  Published: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
  Accepted: 'bg-teal-500/15 text-teal-600 dark:text-teal-300',
  'Under Review': 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  Submitted: 'bg-sky-500/15 text-sky-600 dark:text-sky-300',
  'In Preparation': 'bg-slate-500/15 text-slate-600 dark:text-slate-300',
};

export function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[status] ?? statusStyles['In Preparation']}`}>
      {status}
    </span>
  );
}

export function PrimaryButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href}
      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-electric-400 px-5 py-3 font-semibold text-white shadow-glow transition hover:opacity-90">
      {children}
    </Link>
  );
}
export function GhostButton({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href}
      className="inline-flex items-center gap-2 rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-800 backdrop-blur transition hover:border-electric-500 dark:border-white/20 dark:text-white">
      {children}
    </Link>
  );
}
