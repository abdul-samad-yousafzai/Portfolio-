import type { Metadata } from 'next';
import { forbidden, redirect } from 'next/navigation';
import { createClient, supabaseConfigured } from '@/lib/supabase/server';

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!supabaseConfigured) redirect('/admin/login');

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect('/admin/login');

  const { data: admin, error } = await supabase.from('admin_users')
    .select('role').eq('id', user.id).maybeSingle();
  if (error) throw new Error(`Failed to verify admin access: ${error.message}`);
  if (admin?.role !== 'admin') forbidden();

  return children;
}