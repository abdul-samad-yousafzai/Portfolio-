import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';
import { publicSupabase } from '@/lib/supabase/public';

export const revalidate = 3600;

const staticPages = [
  '', '/about', '/research', '/projects', '/experience',
  '/courses', '/events', '/skills', '/contact',
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const entries: MetadataRoute.Sitemap = staticPages.map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: now,
  }));

  try {
    const supabase = publicSupabase();
    if (!supabase) return entries;

    const [pubs, projects] = await Promise.all([
      supabase.from('publications').select('*')
        .eq('visibility', 'published').eq('archived', false),
      supabase.from('projects').select('*').eq('visibility', 'published'),
    ]);

    if (pubs.error) console.error('Sitemap publications:', pubs.error.message);
    if (projects.error) console.error('Sitemap projects:', projects.error.message);

    for (const row of pubs.data ?? []) {
      const key = row.slug ?? row.id;
      entries.push({
        url: `${siteUrl}/research/${key}`,
        lastModified: row.updated_at ? new Date(row.updated_at) : now,
      });
    }
    for (const row of projects.data ?? []) {
      const key = row.slug ?? row.id;
      entries.push({
        url: `${siteUrl}/projects/${key}`,
        lastModified: row.updated_at ? new Date(row.updated_at) : now,
      });
    }
  } catch (error) {
    console.error('Sitemap failed, returning static pages only:', error);
  }

  return entries;
}