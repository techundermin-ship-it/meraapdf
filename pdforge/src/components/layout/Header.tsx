'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Zap, Home } from 'lucide-react';
import { LanguageSwitcher } from './LanguageSwitcher';

export function Header() {
  const pathname = usePathname();
  const isHome = pathname === '/';

  return (
    <header className="sticky top-0 z-50 glass border-b border-[var(--border)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:shadow-indigo-500/40 transition-shadow">
            <Zap size={16} className="text-white" />
          </div>
          <span className="font-bold text-lg tracking-tight">PDForge</span>
        </Link>

        <div className="flex items-center gap-4">
          <LanguageSwitcher />
          {!isHome && (
            <Link
              href="/"
              className="hidden sm:flex items-center gap-1.5 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
            >
              <Home size={14} />
              All Tools
            </Link>
          )}
          <span className="text-xs text-[var(--text-secondary)] hidden md:block px-3 py-1.5 rounded-full border border-[var(--border)]">
            100% browser-side · zero uploads
          </span>
        </div>
      </div>
    </header>
  );
}
