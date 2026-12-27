'use client';
import { useState } from 'react';
import { Send, CheckCircle2 } from 'lucide-react';
import { createClient, supabaseConfigured } from '@/lib/supabase/client';

const inputCls =
  'w-full rounded-xl border border-slate-300 bg-white/80 px-4 py-3 dark:border-white/15 dark:bg-white/5';

export default function ContactForm() {
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    if (!supabaseConfigured) {
      setError('Contact form is not connected yet. Please add Supabase keys in .env.local.');
      setState('error'); return;
    }
    setState('sending');
    const supabase = createClient();
    const { error } = await supabase.from('contact_messages').insert({
      name: String(form.get('name')), email: String(form.get('email')),
      subject: String(form.get('subject') || ''), message: String(form.get('message')),
    });
    if (error) { setError(error.message); setState('error'); }
    else { setState('sent'); e.currentTarget.reset(); }
  }

  if (state === 'sent') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-6">
        <CheckCircle2 className="text-emerald-500" />
        <p>Thank you — your message has been saved and will appear in the admin dashboard.</p>
      </div>
    );
  }
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <input name="name" required placeholder="Your name" className={inputCls} aria-label="Your name" />
        <input name="email" type="email" required placeholder="Your email" className={inputCls} aria-label="Your email" />
      </div>
      <input name="subject" placeholder="Subject" className={inputCls} aria-label="Subject" />
      <textarea name="message" required rows={6} placeholder="Your message" className={inputCls} aria-label="Your message" />
      {state === 'error' && <p className="text-sm text-red-500">{error}</p>}
      <button disabled={state === 'sending'}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-electric-600 to-electric-400 px-6 py-3 font-semibold text-white shadow-glow transition hover:opacity-90 disabled:opacity-60">
        <Send size={17} /> {state === 'sending' ? 'Sending…' : 'Send Message'}
      </button>
    </form>
  );
}
