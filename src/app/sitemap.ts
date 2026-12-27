import type { MetadataRoute } from 'next';
import { getPublications, getProjects } from '@/lib/data';
import { siteUrl } from '@/lib/site';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticPages = ['', '/about', '/research', '/projects', '/experience',
    '/courses', '/events', '/skills', '/contact']
    .map((p) => ({ url: `${siteUrl}${p}`, lastModified: new Date() }));

  try {
    const [pubs, projects] = await Promise.all([getPublications(), getProjects()]);
    return [
      ...staticPages,
      ...pubs.map((p) => ({ url: `${siteUrl}/research/${p.slug ?? p.id}`, lastModified: new Date() })),
      ...projects.map((p) => ({ url: `${siteUrl}/projects/${p.slug ?? p.id}`, lastModified: new Date() })),
    ];
  } catch (error) {
    console.error('Failed to build dynamic sitemap entries:', error);
    return staticPages;
  }
}
