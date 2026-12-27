import type { Metadata } from 'next';
import './globals.css';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import LiveBackground from '@/components/LiveBackground';

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: 'Abdul Samad — Portfolio & Research', template: '%s | Abdul Samad' },
  description:
    'Personal portfolio and research platform of Abdul Samad, Computer Science student, researcher and software developer.',
  openGraph: {
    title: 'Abdul Samad — Portfolio & Research',
    description: 'Computer Science student, researcher and software developer.',
    type: 'profile', url: siteUrl,
  },
  robots: { index: true, follow: true },
};

const personSchema = {
  '@context': 'https://schema.org', '@type': 'Person', name: 'Abdul Samad',
  jobTitle: 'Computer Science Student, Researcher and Software Developer', url: siteUrl,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased dark:bg-navy-950 dark:text-slate-100" suppressHydrationWarning>
        <script type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personSchema) }} />
        <LiveBackground />
        <div className="relative z-10">
          <Navbar />
          <main>{children}</main>
          <Footer />
        </div>
      </body>
    </html>
  );
}
