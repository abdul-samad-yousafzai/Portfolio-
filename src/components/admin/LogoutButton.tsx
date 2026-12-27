'use client';
import { useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';

export default function LogoutButton() {
  const router = useRouter();
  async function logout() {
    if (supabaseConfigured) await createClient().auth.signOut();
    router.push('/admin/login'); router.refresh();
  }
  return (
    <button onClick={logout}
      className="flex items-center gap-2 rounded-lg px-3 py-2 font-medium text-red-500 hover:bg-red-500/10">
      <LogOut size={17} /> Logout
    </button>
  );
}
