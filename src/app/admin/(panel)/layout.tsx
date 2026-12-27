import Link from 'next/link';
import { LayoutDashboard, ExternalLink } from 'lucide-react';
import { MODULES } from '@/lib/modules';
import LogoutButton from '@/components/admin/LogoutButton';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-5 py-10 lg:grid-cols-[240px_1fr]">
      <aside className="h-fit rounded-2xl border border-slate-200/70 bg-white/70 p-4 backdrop-blur dark:border-white/10 dark:bg-white/5">
        <p className="px-2 text-xs font-bold uppercase tracking-widest text-slate-400">Admin CMS</p>
        <nav className="mt-4 space-y-1" aria-label="Admin">
          <Link href="/admin" className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-electric-500/10">
            <LayoutDashboard size={17} /> Dashboard
          </Link>
          {MODULES.map((m) => (
            <Link key={m.slug} href={`/admin/${m.slug}`}
              className="block rounded-lg px-3 py-2 font-medium hover:bg-electric-500/10">
              {m.label}
            </Link>
          ))}
          <Link href="/" className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium hover:bg-electric-500/10">
            <ExternalLink size={17} /> View website
          </Link>
        </nav>
        <div className="mt-4 border-t border-slate-200 pt-4 dark:border-white/10">
          <LogoutButton />
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
