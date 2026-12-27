import type { MetadataRoute } from 'next';
import { getPublications, getProjects } from '@/lib/data';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
  const staticPages = ['', '/about', '/research', '/projects', '/experience',
    '/courses', '/events', '/skills', '/contact']
    .map((p) => ({ url: `${base}${p}`, lastModified: new Date() }));
  const [pubs, projects] = await Promise.all([getPublications(), getProjects()]);
  return [
    ...staticPages,
    ...pubs.map((p) => ({ url: `${base}/research/${p.slug ?? p.id}`, lastModified: new Date() })),
    ...projects.map((p) => ({ url: `${base}/projects/${p.slug ?? p.id}`, lastModified: new Date() })),
  ];
}
