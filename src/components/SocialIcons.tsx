import { Github, Linkedin, Instagram, Twitter, Youtube, Mail, Globe, GraduationCap, BookOpen, Fingerprint } from 'lucide-react';
import type { Row } from '@/lib/types';

const ICONS: Record<string, typeof Github> = {
  github: Github, linkedin: Linkedin, instagram: Instagram, x: Twitter, twitter: Twitter,
  youtube: Youtube, email: Mail, website: Globe, 'google scholar': GraduationCap,
  researchgate: BookOpen, orcid: Fingerprint,
};

export default function SocialIcons({ links }: { links: Row[] }) {
  if (!links.length) return null;
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((l) => {
        const Icon = ICONS[String(l.platform).toLowerCase()] ?? Globe;
        const href = String(l.platform).toLowerCase() === 'email'
          ? `mailto:${l.url}` : String(l.url);
        return (
          <a key={l.id} href={href} target="_blank" rel="noreferrer"
            aria-label={String(l.platform)} title={String(l.platform)}
            className="rounded-full border border-slate-300 p-2.5 text-slate-700 transition hover:border-electric-500 hover:text-electric-500 dark:border-white/20 dark:text-slate-200">
            {l.icon_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={String(l.icon_url)} alt={String(l.platform)} className="h-5 w-5" />
              : <Icon size={20} />}
          </a>
        );
      })}
    </div>
  );
}
