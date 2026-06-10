import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Header } from '@/components/layout/Header';
import { Footer } from '@/components/layout/Footer';
import { ErrorBoundary } from '@/components/ui/error-boundary';
import { ToastContainer } from '@/components/ui/toast';
import { OnboardingTour } from '@/components/layout/OnboardingTour';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'PDForge — Free PDF Tools',
  description:
    'Merge, split, compress, convert, edit, and secure PDFs. 100% browser-side processing. Your files never leave your device.',
  keywords: [
    'PDF tools',
    'merge PDF',
    'split PDF',
    'compress PDF',
    'PDF to JPG',
    'JPG to PDF',
    'free PDF editor',
    'private PDF tools',
  ],
  themeColor: '#0f172a',
  icons: {
    icon: '/favicon.ico',
    shortcut: '/favicon-16x16.png',
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    title: 'PDForge — Free PDF Tools',
    description: 'Fast, private PDF tools that run in your browser.',
    url: 'https://your-domain.example/',
    siteName: 'PDForge',
  },
  manifest: '/manifest.json',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen flex flex-col antialiased bg-[var(--bg-primary)] text-[var(--text-primary)]">
        <ErrorBoundary>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
          <ToastContainer />
          <OnboardingTour />
        </ErrorBoundary>
      </body>
    </html>
  );
}
