import Link from 'next/link';
import { GlassCard } from '@/components/ui';
import { createClient, supabaseConfigured } from '@/lib/supabase/server';
import { MODULES } from '@/lib/modules';

export const dynamic = 'force-dynamic';

async function count(table: string, filter?: [string, string]) {
  if (!supabaseConfigured) return 0;
  const supabase = await createClient();
  let q = supabase.from(table).select('*', { count: 'exact', head: true });
  if (filter) q = q.eq(filter[0], filter[1]);
  const { count } = await q;
  return count ?? 0;
}

export default async function AdminDashboard() {
  const [pubs, published, accepted, underReview, projects, courses, events, certs, inquiries] =
    await Promise.all([
      count('publications'), count('publications', ['status', 'Published']),
      count('publications', ['status', 'Accepted']),
      count('publications', ['status', 'Under Review']),
      count('projects'), count('courses'), count('events'),
      count('certificates'), count('contact_messages'),
    ]);
  const stats = [
    ['Total Publications', pubs], ['Published Papers', published],
    ['Accepted Papers', accepted], ['Under Review', underReview],
    ['Total Projects', projects], ['Total Courses', courses],
    ['Total Events', events], ['Total Certificates', certs],
    ['Website Inquiries', inquiries],
  ] as const;
  return (
    <div>
      <h1 className="text-3xl font-bold">Dashboard</h1>
      <p className="mt-1 text-slate-500">Manage every section of your portfolio without editing code.</p>
      {!supabaseConfigured && (
        <div className="mt-5 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-5">
          Supabase is not connected yet. Follow the README: create a Supabase project,
          run <code>supabase/schema.sql</code>, fill <code>.env.local</code>, create your admin user.
        </div>
      )}
      <div className="mt-7 grid grid-cols-2 gap-4 md:grid-cols-3">
        {stats.map(([label, value]) => (
          <GlassCard key={label} className="text-center">
            <p className="text-4xl font-extrabold text-electric-500">{value}</p>
            <p className="mt-1 text-sm text-slate-500">{label}</p>
          </GlassCard>
        ))}
      </div>
      <h2 className="mt-10 text-xl font-bold">Content Modules</h2>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {MODULES.map((m) => (
          <Link key={m.slug} href={`/admin/${m.slug}`}>
            <GlassCard className="h-full">
              <p className="font-bold">{m.label}</p>
              <p className="mt-1 text-sm text-slate-500">{m.description}</p>
            </GlassCard>
          </Link>
        ))}
      </div>
    </div>
  );
}
