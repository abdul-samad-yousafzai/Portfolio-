'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function Footer() {
  const [year, setYear] = useState<number | null>(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="border-t border-slate-200/60 py-8 dark:border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-5 text-sm text-slate-500 dark:text-slate-400 sm:flex-row">
        <p>© {year ?? ''} Abdul Samad. All rights reserved.</p>
        <div className="flex gap-5">
          <Link href="/research" className="hover:text-electric-500">Research</Link>
          <Link href="/projects" className="hover:text-electric-500">Projects</Link>
          <Link href="/contact" className="hover:text-electric-500">Contact</Link>
        </div>
      </div>
    </footer>
  );
}
