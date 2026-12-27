'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import ThemeToggle from './ThemeToggle';

const LINKS = [
  ['Home', '/'], ['About', '/about'], ['Research', '/research'], ['Projects', '/projects'],
  ['Experience', '/experience'], ['Courses', '/courses'], ['Events', '/events'],
  ['Skills', '/skills'], ['Contact', '/contact'],
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/60 bg-white/70 backdrop-blur dark:border-white/10 dark:bg-navy-950/70">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3" aria-label="Main">
        <Link href="/" className="text-lg font-bold text-slate-900 dark:text-white">
          Abdul <span className="text-electric-500">Samad</span>
        </Link>
        <div className="hidden items-center gap-5 lg:flex">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href}
              className={`text-sm font-medium transition hover:text-electric-500 ${
                pathname === href ? 'text-electric-500' : 'text-slate-700 dark:text-slate-200'}`}>
              {label}
            </Link>
          ))}
          <ThemeToggle />
        </div>
        <div className="flex items-center gap-3 lg:hidden">
          <ThemeToggle />
          <button onClick={() => setOpen(!open)} aria-label="Menu"
            className="text-slate-800 dark:text-white">{open ? <X /> : <Menu />}</button>
        </div>
      </nav>
      {open && (
        <div className="border-t border-slate-200/60 px-5 py-3 dark:border-white/10 lg:hidden">
          {LINKS.map(([label, href]) => (
            <Link key={href} href={href} onClick={() => setOpen(false)}
              className="block py-2 font-medium text-slate-800 dark:text-slate-100">{label}</Link>
          ))}
        </div>
      )}
    </header>
  );
}
