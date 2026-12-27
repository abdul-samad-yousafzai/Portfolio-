import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-2xl px-5 py-28 text-center">
      <p className="text-7xl font-extrabold text-electric-500">404</p>
      <h1 className="mt-4 text-2xl font-bold">Page not found</h1>
      <p className="mt-2 text-slate-500">The page you are looking for does not exist or has moved.</p>
      <Link href="/" className="mt-8 inline-block rounded-xl bg-gradient-to-r from-electric-600 to-electric-400 px-6 py-3 font-semibold text-white">
        Back to home
      </Link>
    </section>
  );
}
