export type FieldType =
  | 'text' | 'textarea' | 'number' | 'date' | 'select' | 'checkbox' | 'url' | 'file';

export interface Field {
  name: string; label: string; type: FieldType;
  options?: string[]; bucket?: string; accept?: string; required?: boolean;
  placeholder?: string;
}
export interface ModuleConfig {
  slug: string; label: string; table: string; titleField: string;
  description: string; fields: Field[]; singleton?: boolean; readOnlyCreate?: boolean;
}

const vis: Field = { name: 'visibility', label: 'Visibility', type: 'select', options: ['draft', 'published'] };
const sort: Field = { name: 'sort_order', label: 'Sort order', type: 'number' };
const t = (name: string, label: string, extra: Partial<Field> = {}): Field =>
  ({ name, label, type: 'text', ...extra });
const ta = (name: string, label: string): Field => ({ name, label, type: 'textarea' });
const url = (name: string, label: string): Field => ({ name, label, type: 'url' });
const date = (name: string, label: string): Field => ({ name, label, type: 'date' });
const file = (name: string, label: string, bucket: string, accept: string): Field =>
  ({ name, label, type: 'file', bucket, accept });

export const MODULES: ModuleConfig[] = [
  { slug: 'profile', label: 'Profile', table: 'profiles', titleField: 'full_name', singleton: true,
    description: 'Name, headline, biography, photo and CV shown across the site.',
    fields: [t('full_name', 'Full name', { required: true }), t('headline', 'Headline'),
      ta('short_bio', 'Short biography'), ta('about', 'About me'),
      ta('academic_background', 'Academic background'), ta('career_objectives', 'Career objectives'),
      ta('professional_journey', 'Professional journey'), t('email', 'Email'),
      t('phone', 'Phone (shown on contact page)'), t('location', 'Location'),
      file('photo_url', 'Profile photograph', 'profile-photos', 'image/*'),
      file('cv_url', 'CV (PDF)', 'cv', 'application/pdf'), vis] },
  { slug: 'publications', label: 'Publications', table: 'publications', titleField: 'title',
    description: 'Manage publications with authors, journal, volume/issue/pages, publisher and DOI. Status is shown exactly as selected — accepted is never shown as published.',
    fields: [t('title', 'Paper title', { required: true }), t('authors', 'All authors (comma separated)', { required: true }),
      { name: 'author_position', label: 'Your author position', type: 'number' },
      t('journal', 'Journal name'),
      { name: 'volume', label: 'Volume', type: 'number' },
      { name: 'issue', label: 'Issue', type: 'number' },
      t('pages', 'Pages / article number'), t('publisher', 'Publisher'),
      { name: 'status', label: 'Publication status', type: 'select',
        options: ['Published', 'Accepted', 'Under Review', 'Submitted', 'In Preparation'] },
      date('publication_date', 'Publication date'), date('acceptance_date', 'Acceptance date'),
      date('submission_date', 'Submission date'), t('doi', 'DOI (e.g. 10.xxxx/xxxxx)'),
      ta('abstract', 'Abstract'), t('keywords', 'Keywords (comma separated)'),
      t('category', 'Research category'), t('indexing_info', 'Journal indexing (SCIE, Scopus…)'),
      file('pdf_url', 'Paper PDF', 'publication-pdfs', 'application/pdf'),
      url('external_url', 'External publication URL'),
      { name: 'archived', label: 'Archived (hidden from public site)', type: 'checkbox' },
      vis, sort] },
  { slug: 'research-interests', label: 'Research Interests', table: 'research_interests', titleField: 'name',
    description: 'Editable research interest categories.',
    fields: [t('name', 'Name', { required: true }), ta('description', 'Description'), vis, sort] },
  { slug: 'projects', label: 'Projects', table: 'projects', titleField: 'name',
    description: 'Unlimited projects with image, stack and links.',
    fields: [t('name', 'Project name', { required: true }), ta('description', 'Description'),
      file('image_url', 'Project image', 'project-images', 'image/*'),
      t('tech_stack', 'Technology stack (comma separated)'), url('github_url', 'GitHub repository'),
      url('live_url', 'Live demo URL'), t('category', 'Category'),
      { name: 'status', label: 'Status', type: 'select', options: ['Completed', 'In Progress', 'Planned'] },
      { name: 'featured', label: 'Featured on homepage', type: 'checkbox' }, vis, sort] },
  { slug: 'experience', label: 'Experience', table: 'experiences', titleField: 'position',
    description: 'Internships, roles, university activities and collaborations.',
    fields: [t('organization', 'Organization', { required: true }), t('position', 'Position', { required: true }),
      ta('description', 'Description'), t('location', 'Location'), date('start_date', 'Start date'),
      date('end_date', 'End date (empty = present)'),
      file('logo_url', 'Organization logo', 'project-images', 'image/*'),
      file('document_url', 'Supporting document / recommendation letter', 'certificates', 'application/pdf,image/*'),
      vis, sort] },
  { slug: 'education', label: 'Education', table: 'education', titleField: 'institution',
    description: 'Degrees and institutions shown on the About page.',
    fields: [t('institution', 'Institution', { required: true }), t('degree', 'Degree'),
      t('field', 'Field of study'), t('period', 'Period (e.g. 2024 - 2031)'),
      t('location', 'Location'), ta('description', 'Description'), vis, sort] },
  { slug: 'courses', label: 'Courses', table: 'courses', titleField: 'title',
    description: 'Online courses, training and workshops.',
    fields: [t('title', 'Course title', { required: true }), t('provider', 'Provider'),
      ta('description', 'Description'), date('completion_date', 'Completion date'),
      file('certificate_url', 'Certificate (image/PDF)', 'certificates', 'image/*,application/pdf'),
      url('credential_url', 'Credential URL'), vis, sort] },
  { slug: 'certifications', label: 'Certifications', table: 'certificates', titleField: 'title',
    description: 'Professional certifications with uploaded files.',
    fields: [t('title', 'Certificate title', { required: true }), t('issuer', 'Issuer'),
      date('issue_date', 'Issue date'), date('expiry_date', 'Expiry date'),
      file('file_url', 'Certificate file (image/PDF)', 'certificates', 'image/*,application/pdf'),
      url('credential_url', 'Credential URL'), vis, sort] },
  { slug: 'events', label: 'Events', table: 'events', titleField: 'name',
    description: 'Events you organized, spoke at, volunteered for or attended.',
    fields: [t('name', 'Event name', { required: true }), date('event_date', 'Event date'),
      t('organizer', 'Organizer'),
      { name: 'role', label: 'Your role', type: 'select',
        options: ['Organizer', 'Volunteer', 'Speaker', 'Participant'] },
      ta('description', 'Description'),
      file('photo_url', 'Event photograph', 'project-images', 'image/*'),
      file('certificate_url', 'Participation certificate', 'certificates', 'image/*,application/pdf'),
      url('link_url', 'Event / registration link'), vis, sort] },
  { slug: 'social-links', label: 'Social Links', table: 'social_links', titleField: 'platform',
    description: 'LinkedIn, GitHub, ORCID, ResearchGate, Google Scholar, Instagram, X, YouTube, Email, Website.',
    fields: [t('platform', 'Platform', { required: true }), url('url', 'Profile URL'),
      file('icon_url', 'Custom icon (optional)', 'profile-photos', 'image/*'),
      { name: 'enabled', label: 'Enabled', type: 'checkbox' }, vis, sort] },
  { slug: 'skills', label: 'Skills', table: 'skills', titleField: 'name',
    description: 'Languages, frameworks, databases, research and AI/ML tools, soft skills.',
    fields: [t('name', 'Skill', { required: true }),
      { name: 'category', label: 'Category', type: 'select',
        options: ['Programming Languages', 'Frameworks', 'Databases', 'Research Tools', 'AI/ML Tools', 'Soft Skills'] },
      { name: 'level', label: 'Level (0–100, optional)', type: 'number' }, vis, sort] },
  { slug: 'achievements', label: 'Achievements', table: 'achievements', titleField: 'title',
    description: 'Academic achievements and awards — only real ones.',
    fields: [t('title', 'Title', { required: true }), ta('description', 'Description'),
      date('achievement_date', 'Date'), t('issuer', 'Issuer / organization'),
      file('file_url', 'Supporting file', 'certificates', 'image/*,application/pdf'), vis, sort] },
  { slug: 'contact-messages', label: 'Contact Messages', table: 'contact_messages', titleField: 'subject',
    description: 'Messages sent through the contact form.', readOnlyCreate: true,
    fields: [t('name', 'Name'), t('email', 'Email'), t('subject', 'Subject'), ta('message', 'Message'),
      { name: 'is_read', label: 'Read', type: 'checkbox' }] },
  { slug: 'site-settings', label: 'Website Settings', table: 'site_settings', titleField: 'key',
    description: 'Key/value settings such as site_title and site_description.',
    fields: [t('key', 'Key', { required: true }), ta('value', 'Value'), vis] },
];

export const moduleBySlug = (slug: string) => MODULES.find((m) => m.slug === slug);
