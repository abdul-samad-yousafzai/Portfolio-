const configuredSiteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.abdul-samad.xyz';

export const siteUrl = configuredSiteUrl.replace(/\/+$/, '');
