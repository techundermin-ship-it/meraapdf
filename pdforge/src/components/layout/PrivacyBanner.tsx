'use client';

import { ShieldCheck, Lock, CloudOff } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export function PrivacyBanner() {
  const { t } = useTranslation();

  return (
    <section className="glass rounded-[32px] border border-white/10 p-6 shadow-glow">
      <div className="flex items-center gap-3 text-[var(--accent)]">
        <ShieldCheck className="h-5 w-5" />
        <p className="text-sm font-semibold uppercase tracking-[0.35em]">{t('home.privacy.title')}</p>
      </div>
      <div className="mt-6 space-y-4 text-[var(--text-secondary)]">
        <p>
          {t('home.privacy.description')}
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <Lock className="h-4 w-4 text-[var(--accent)]" />
              Secure by default
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Local encryption and password protection are handled in-browser.</p>
          </div>
          <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-100">
              <CloudOff className="h-4 w-4 text-[var(--accent)]" />
              Offline friendly
            </div>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">Your workflow remains fast, even when you are not connected to the internet.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
