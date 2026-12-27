'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Lock } from 'lucide-react';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetSent, setResetSent] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!supabaseConfigured) {
      setError('Supabase is not connected. Add your keys to .env.local first (see README).');
      return;
    }
    setBusy(true); setError('');
    const form = new FormData(e.currentTarget);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: String(form.get('email')), password: String(form.get('password')),
    });
    setBusy(false);
    if (error) { setError(error.message); return; }
    router.push('/admin'); router.refresh();
  }

  async function onReset(e: React.MouseEvent<HTMLButtonElement>) {
    const form = e.currentTarget.form!;
    const email = String(new FormData(form).get('email') || '');
    if (!email) { setError('Enter your email first, then click Forgot password.'); return; }
    const supabase = createClient();
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/admin/login`,
    });
    if (error) setError(error.message); else setResetSent(true);
  }

  const inputCls = 'w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-slate-900 dark:border-white/15 dark:bg-white/5 dark:text-white';
  return (
    <section className="mx-auto max-w-md px-5 py-24">
      <div className="rounded-3xl border border-slate-200/70 bg-white/70 p-8 shadow-glow backdrop-blur dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-electric-500/15 p-3 text-electric-500"><Lock /></span>
          <div>
            <h1 className="text-2xl font-bold">Admin Login</h1>
            <p className="text-sm text-slate-500">Abdul Samad — Portfolio CMS</p>
          </div>
        </div>
        <form onSubmit={onSubmit} className="mt-7 space-y-4">
          <input name="email" type="email" required placeholder="Admin email" className={inputCls} aria-label="Admin email" />
          <input name="password" type="password" required placeholder="Password" className={inputCls} aria-label="Password" />
          {error && <p className="text-sm text-red-500">{error}</p>}
          {resetSent && <p className="text-sm text-emerald-500">Password reset email sent.</p>}
          <button disabled={busy}
            className="w-full rounded-xl bg-gradient-to-r from-electric-600 to-electric-400 py-3 font-semibold text-white disabled:opacity-60">
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
          <button type="button" onClick={onReset}
            className="w-full text-sm font-medium text-electric-500 hover:underline">
            Forgot password?
          </button>
        </form>
      </div>
    </section>
  );
}