export type Visibility = 'draft' | 'published';
export type PublicationStatus =
  | 'Published' | 'Accepted' | 'Under Review' | 'Submitted' | 'In Preparation';

export interface Profile {
  id?: string; full_name: string; headline?: string | null; short_bio?: string | null;
  about?: string | null; academic_background?: string | null;
  career_objectives?: string | null; professional_journey?: string | null;
  email?: string | null; phone?: string | null; location?: string | null;
  photo_url?: string | null; cv_url?: string | null; visibility?: Visibility;
}
export interface Publication {
  id: string; slug?: string | null; title: string; authors: string;
  author_position?: number | null; journal?: string | null;
  volume?: number | null; issue?: number | null; pages?: string | null;
  publisher?: string | null; status: PublicationStatus;
  publication_date?: string | null; acceptance_date?: string | null;
  submission_date?: string | null; doi?: string | null; abstract?: string | null;
  keywords?: string | null; category?: string | null; indexing_info?: string | null;
  pdf_url?: string | null; external_url?: string | null; archived?: boolean;
  visibility?: Visibility; sort_order?: number; created_at?: string;
}
export interface Project {
  id: string; slug?: string | null; name: string; description?: string | null;
  image_url?: string | null; tech_stack?: string | null; github_url?: string | null;
  live_url?: string | null; category?: string | null; status?: string | null;
  featured?: boolean; visibility?: Visibility; sort_order?: number;
}
export type Row = Record<string, unknown> & { id: string };
