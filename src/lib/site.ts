const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://abdul-samad-cs.vercel.app';

export const siteUrl = configuredSiteUrl.replace(/\/+$/, '');
