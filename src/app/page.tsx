import Image from 'next/image';
import Link from 'next/link';
import { Download, FlaskConical, FolderGit2, ArrowRight } from 'lucide-react';
import TypingText from '@/components/TypingText';
import Reveal from '@/components/Reveal';
import SocialIcons from '@/components/SocialIcons';
import { Section, GlassCard, PrimaryButton, GhostButton, StatusBadge, EmptyState } from '@/components/ui';
import {
  getProfile, getPublications, getProjects, getFeaturedProjects, getInterests, getSocialLinks,
} from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [profile, publications, projects, featuredProjects, interests, socials] = await Promise.all([
    getProfile(), getPublications(), getProjects(), getFeaturedProjects(), getInterests(), getSocialLinks(),
  ]);
  const stats = [
    ['Publications', publications.length],
    ['Published', publications.filter((p) => p.status === 'Published').length],
    ['Projects', projects.length],
    ['Research Interests', interests.length],
  ] as const;

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-br from-electric-600/20 via-transparent to-electric-400/10" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-10 px-5 py-20 md:grid-cols-[1.4fr_1fr]">
          <Reveal>
            <p className="font-semibold uppercase tracking-widest text-electric-500">Welcome to my portfolio</p>
            {profile?.full_name && (
              <h1 className="mt-3 text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-6xl">
                {profile.full_name}
              </h1>
            )}
            <p className="mt-4 text-2xl font-semibold"><TypingText /></p>
            {profile?.short_bio && (
              <p className="mt-5 max-w-xl text-lg text-slate-600 dark:text-slate-300">{profile.short_bio}</p>
            )}
            <div className="mt-8 flex flex-wrap gap-4">
              <PrimaryButton href="/research"><FlaskConical size={18} /> View My Research</PrimaryButton>
              <GhostButton href="/projects"><FolderGit2 size={18} /> Explore My Projects</GhostButton>
              {profile?.cv_url && (
                <GhostButton href={profile.cv_url}><Download size={18} /> Download CV</GhostButton>
              )}
            </div>
            <div className="mt-8"><SocialIcons links={socials} /></div>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mx-auto aspect-square w-full max-w-sm overflow-hidden rounded-3xl border border-white/20 shadow-glow">
              {profile?.photo_url ? (
                <Image src={profile.photo_url} alt={profile.full_name} width={640} height={640}
                  className="h-full w-full object-cover" priority />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-navy-800 to-electric-600 text-7xl font-extrabold text-white"
                  aria-label="Profile photo placeholder — upload your photo in Admin > Profile">
                  AS
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>

      {/* Stats */}
      <Section title="At a Glance">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {stats.map(([label, value]) => (
            <GlassCard key={label} className="text-center">
              <p className="text-4xl font-extrabold text-electric-500">{value}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{label}</p>
            </GlassCard>
          ))}
        </div>
      </Section>

      {/* Research interests */}
      <Section title="Research Interests" subtitle="Areas I am actively studying and building in.">
        <div className="flex flex-wrap gap-3">
          {interests.map((i) => (
            <span key={String(i.id)}
              className="rounded-full border border-electric-500/40 bg-electric-500/10 px-4 py-2 font-medium text-slate-800 dark:text-slate-100">
              {String(i.name)}
            </span>
          ))}
        </div>
      </Section>

      {/* Latest research */}
      <Section title="Latest Research">
        {publications.length === 0 ? (
          <EmptyState text="Publications will appear here once added in the admin dashboard." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {publications.slice(0, 4).map((p) => (
              <GlassCard key={p.id}>
                <StatusBadge status={p.status} />
                <h3 className="mt-3 text-lg font-bold text-slate-900 dark:text-white">{p.title}</h3>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{p.authors}</p>
                {p.journal && <p className="text-sm italic text-slate-500 dark:text-slate-400">{p.journal}</p>}
                <Link href={`/research/${p.slug ?? p.id}`}
                  className="mt-4 inline-flex items-center gap-1 font-semibold text-electric-500 hover:underline">
                  Details <ArrowRight size={16} />
                </Link>
              </GlassCard>
            ))}
          </div>
        )}
      </Section>

      {/* Featured projects */}
      {featuredProjects.length > 0 && (
        <Section title="Featured Projects">
          <div className="grid gap-5 md:grid-cols-3">
            {featuredProjects.map((p) => (
              <GlassCard key={p.id}>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white">{p.name}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-slate-600 dark:text-slate-300">{p.description}</p>
                <Link href={`/projects/${p.slug ?? p.id}`}
                  className="mt-4 inline-flex items-center gap-1 font-semibold text-electric-500 hover:underline">
                  View project <ArrowRight size={16} />
                </Link>
              </GlassCard>
            ))}
          </div>
        </Section>
      )}
    </>
  );
}
