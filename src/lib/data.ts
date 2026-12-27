import { createClient, supabaseConfigured } from './supabase/server';
import type { Profile, Publication, Project, Row } from './types';

// Supabase errors are plain objects, so console.error often shows {}.
// This helper prints the useful fields instead.
function logSupabaseError(label: string, error: unknown) {
  if (error && typeof error === 'object' && 'message' in error) {
    const e = error as { message?: string; details?: string; hint?: string; code?: string };
    console.error(label, {
      message: e.message,
      details: e.details,
      hint: e.hint,
      code: e.code,
    });
  } else {
    console.error(label, error);
  }
}

async function rows(table: string, order = 'sort_order'): Promise<Row[]> {
  if (!supabaseConfigured) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from(table).select('*')
      .order(order, { ascending: true });
    if (error) {
      logSupabaseError(`Failed to fetch ${table}:`, error);
      return [];
    }
    return (data ?? []) as Row[];
  } catch (error) {
    logSupabaseError(`Failed to fetch ${table}:`, error);
    return [];
  }
}

export async function getProfile(): Promise<Profile | null> {
  if (!supabaseConfigured) return null;
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('profiles').select('*').limit(1).maybeSingle();
    if (error) {
      logSupabaseError('Failed to fetch profile:', error);
      return null;
    }
    return data as Profile | null;
  } catch (error) {
    logSupabaseError('Failed to fetch profile:', error);
    return null;
  }
}

export async function getPublications(): Promise<Publication[]> {
  if (!supabaseConfigured) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('publications').select('*')
      .eq('archived', false)
      .order('publication_date', { ascending: false, nullsFirst: false });
    if (error) {
      logSupabaseError('Failed to fetch publications:', error);
      return [];
    }
    return (data ?? []) as Publication[];
  } catch (error) {
    logSupabaseError('Failed to fetch publications:', error);
    return [];
  }
}

export async function getPublication(id: string): Promise<Publication | null> {
  if (!supabaseConfigured) return null;
  try {
    const supabase = await createClient();
    const bySlug = await supabase.from('publications').select('*').eq('slug', id).maybeSingle();
    if (bySlug.error) {
      logSupabaseError('Failed to fetch publication by slug:', bySlug.error);
      return null;
    }
    if (bySlug.data) return bySlug.data as Publication;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
      return null;
    const byId = await supabase.from('publications').select('*').eq('id', id).maybeSingle();
    if (byId.error) {
      logSupabaseError('Failed to fetch publication by id:', byId.error);
      return null;
    }
    return (byId.data as Publication) ?? null;
  } catch (error) {
    logSupabaseError('Failed to fetch publication:', error);
    return null;
  }
}

export async function getProjects(): Promise<Project[]> {
  return (await rows('projects')) as unknown as Project[];
}

export async function getFeaturedProjects(): Promise<Project[]> {
  if (!supabaseConfigured) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from('projects').select('*')
      .eq('featured', true)
      .order('sort_order', { ascending: true })
      .limit(3);
    if (error) {
      logSupabaseError('Failed to fetch featured projects:', error);
      return [];
    }
    return (data ?? []) as Project[];
  } catch (error) {
    logSupabaseError('Failed to fetch featured projects:', error);
    return [];
  }
}

export async function getProject(id: string): Promise<Project | null> {
  if (!supabaseConfigured) return null;
  try {
    const supabase = await createClient();
    const bySlug = await supabase.from('projects').select('*').eq('slug', id).maybeSingle();
    if (bySlug.error) {
      logSupabaseError('Failed to fetch project by slug:', bySlug.error);
      return null;
    }
    if (bySlug.data) return bySlug.data as Project;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id))
      return null;
    const byId = await supabase.from('projects').select('*').eq('id', id).maybeSingle();
    if (byId.error) {
      logSupabaseError('Failed to fetch project by id:', byId.error);
      return null;
    }
    return (byId.data as Project) ?? null;
  } catch (error) {
    logSupabaseError('Failed to fetch project:', error);
    return null;
  }
}

export const getInterests = () => rows('research_interests');
export const getExperiences = () => rows('experiences');
export const getEducation = () => rows('education');
export const getCourses = () => rows('courses');
export const getCertificates = () => rows('certificates');
export const getEvents = () => rows('events');
export const getSkills = () => rows('skills');
export const getAchievements = () => rows('achievements');
export const getSocialLinks = () => rows('social_links');