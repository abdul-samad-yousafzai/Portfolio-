import type { Metadata } from 'next';
import { Section, GlassCard, EmptyState } from '@/components/ui';
import Reveal from '@/components/Reveal';
import { getProfile, getInterests, getEducation } from '@/lib/data';

export const metadata: Metadata = { title: 'About' };
export const dynamic = 'force-dynamic';

export default async function AboutPage() {
  const [profile, interests, education] = await Promise.all([getProfile(), getInterests(), getEducation()]);
  const blocks = profile ? [
    ['Introduction', profile.about],
    ['Academic Background', profile.academic_background],
    ['Career Objectives', profile.career_objectives],
    ['Professional Journey', profile.professional_journey],
  ] as const : [];
  return (
    <Section title="About Me" subtitle={profile?.headline ?? undefined}>
      {profile ? (
        <div className="grid gap-5 md:grid-cols-2">
          {blocks.map(([title, body]) => (
            <Reveal key={title}>
              <GlassCard>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 whitespace-pre-line text-slate-600 dark:text-slate-300">
                  {body ?? 'To be added in Admin > Profile.'}
                </p>
              </GlassCard>
            </Reveal>
          ))}
        </div>
      ) : <EmptyState text="Profile information is not available." />}
      {education.length > 0 && (
        <>
          <h3 className="mt-12 text-2xl font-bold text-slate-900 dark:text-white">Education</h3>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {education.map((e) => (
              <GlassCard key={String(e.id)}>
                <p className="font-bold text-slate-900 dark:text-white">{String(e.institution)}</p>
                <p className="mt-1 text-electric-500">
                  {[e.degree, e.field].filter(Boolean).map(String).join(' — ')}
                </p>
                {e.period ? <p className="text-sm text-slate-500">{String(e.period)}</p> : null}
                {e.description ? (
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{String(e.description)}</p>
                ) : null}
              </GlassCard>
            ))}
          </div>
        </>
      )}
      <h3 className="mt-12 text-2xl font-bold text-slate-900 dark:text-white">Research Interests</h3>
      <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {interests.map((i) => (
          <GlassCard key={String(i.id)}>
            <p className="font-bold text-slate-900 dark:text-white">{String(i.name)}</p>
            {i.description ? (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{String(i.description)}</p>
            ) : null}
          </GlassCard>
        ))}
      </div>
    </Section>
  );
}
