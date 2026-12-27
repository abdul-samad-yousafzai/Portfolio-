import type { MetadataRoute } from 'next';
import { siteUrl } from '@/lib/site';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: '*', allow: ['/', '/sitemap.xml'], disallow: ['/admin'] }],
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
