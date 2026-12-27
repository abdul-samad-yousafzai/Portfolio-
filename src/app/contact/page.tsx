import type { Metadata } from 'next';
import { Section, GlassCard } from '@/components/ui';
import ContactForm from '@/components/ContactForm';
import SocialIcons from '@/components/SocialIcons';
import { getProfile, getSocialLinks } from '@/lib/data';

export const metadata: Metadata = { title: 'Contact' };
export const dynamic = 'force-dynamic';

export default async function ContactPage() {
  const [profile, socials] = await Promise.all([getProfile(), getSocialLinks()]);
  return (
    <Section title="Contact"
      subtitle="For research collaboration, academic enquiries or professional opportunities, send a message below.">
      <div className="grid gap-8 md:grid-cols-[1.5fr_1fr]">
        <GlassCard><ContactForm /></GlassCard>
        <GlassCard>
          <h3 className="font-bold text-slate-900 dark:text-white">Connect with me</h3>
          {profile?.email && (
            <p className="mt-3"><a href={`mailto:${profile.email}`} className="text-electric-500 hover:underline">{profile.email}</a></p>
          )}
          {profile?.phone && (
            <p className="mt-1"><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`} className="text-electric-500 hover:underline">{profile.phone}</a></p>
          )}
          {profile?.location && <p className="mt-1 text-slate-500">{profile.location}</p>}
          <div className="mt-5"><SocialIcons links={socials} /></div>
          {socials.length === 0 && (
            <p className="mt-3 text-sm text-slate-500">Add LinkedIn, GitHub and other profiles in Admin &gt; Social Links.</p>
          )}
        </GlassCard>
      </div>
    </Section>
  );
}
