import type { Metadata } from 'next';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import { getSkills, getAchievements } from '@/lib/data';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Skills & Achievements' };
export const dynamic = 'force-dynamic';

export default async function SkillsPage() {
  const [skills, achievements] = await Promise.all([getSkills(), getAchievements()]);
  const categories = Array.from(new Set(skills.map((s) => String(s.category))));
  return (
    <Section title="Skills & Achievements">
      {skills.length === 0 ? (
        <EmptyState text="Skills will appear here once added in Admin > Skills." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {categories.map((cat) => (
            <GlassCard key={cat}>
              <h3 className="font-bold text-slate-900 dark:text-white">{cat}</h3>
              <ul className="mt-4 space-y-3">
                {skills.filter((s) => String(s.category) === cat).map((s) => (
                  <li key={s.id}>
                    <div className="flex justify-between text-sm">
                      <span>{String(s.name)}</span>
                      {s.level != null && <span className="text-slate-500">{String(s.level)}%</span>}
                    </div>
                    {s.level != null && (
                      <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-200 dark:bg-white/10">
                        <div className="h-full rounded-full bg-gradient-to-r from-electric-600 to-electric-400"
                          style={{ width: `${Math.min(100, Number(s.level))}%` }} />
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </GlassCard>
          ))}
        </div>
      )}
      <h3 className="mt-12 text-2xl font-bold">Achievements & Awards</h3>
      <div className="mt-5">
        {achievements.length === 0
          ? <EmptyState text="Achievements will appear here once added in Admin > Achievements." />
          : <div className="grid gap-5 md:grid-cols-2">
              {achievements.map((a) => (
                <GlassCard key={a.id}>
                  <h4 className="font-bold text-slate-900 dark:text-white">{String(a.title)}</h4>
                  <p className="text-sm text-slate-500">
                    {[a.issuer, formatDate(a.achievement_date as string)].filter(Boolean).join(' · ')}
                  </p>
                  {a.description ? <p className="mt-2 text-slate-600 dark:text-slate-300">{String(a.description)}</p> : null}
                </GlassCard>
              ))}
            </div>}
      </div>
    </Section>
  );
}
