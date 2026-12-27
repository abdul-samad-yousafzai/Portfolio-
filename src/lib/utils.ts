export const slugify = (s: string) =>
  s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
export const splitList = (s?: string | null) =>
  (s ?? '').split(',').map((x) => x.trim()).filter(Boolean);
export const formatDate = (d?: string | null) =>
  d ? new Date(d + 'T00:00:00').toLocaleDateString('en-GB',
      { day: 'numeric', month: 'short', year: 'numeric' }) : '';
export const yearOf = (d?: string | null) => (d ? new Date(d).getFullYear() : null);
