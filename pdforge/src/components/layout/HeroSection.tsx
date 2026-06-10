'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import { Sparkles, ShieldCheck, Lock, ArrowRight } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="glass overflow-hidden rounded-[32px] border border-white/10 p-8 shadow-glow backdrop-blur-xl">
      <div className="grid gap-10 lg:grid-cols-[1.35fr_0.85fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--accent)]/20 bg-[var(--accent)]/10 px-4 py-2 text-sm text-[var(--accent)]">
            <Sparkles className="h-4 w-4" />
            {t('home.subtitle')}
          </div>
          <div>
            <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">PDForge</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-5xl">
              {t('home.title')}
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-8 text-[var(--text-secondary)]">
              Merge, split, compress, and protect documents entirely inside your browser. No uploads, no storage, no tracking.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/merge"
              className="inline-flex items-center justify-center rounded-full bg-[var(--accent)] px-6 py-3 text-sm font-semibold text-slate-950 transition hover:bg-indigo-400"
            >
              {t('home.cta.merge')}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
            <Link
              href="/compress"
              className="inline-flex items-center justify-center rounded-full border border-white/10 bg-slate-950/80 px-6 py-3 text-sm font-semibold text-slate-100 transition hover:bg-slate-900"
            >
              {t('home.cta.compress')}
            </Link>
          </div>
        </div>

        <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 shadow-xl shadow-black/10">
          <div className="space-y-5">
            <div className="flex items-center gap-3 rounded-3xl bg-slate-900/80 p-4 text-sm text-slate-200">
              <ShieldCheck className="h-5 w-5 text-[var(--accent)]" />
              100% local processing. Your files never leave the browser.
            </div>
            <div className="grid gap-4">
                <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">{t('home.feature.fastSetup.title')}</p>
                <p className="mt-3 text-base text-[var(--text-secondary)]">{t('home.feature.fastSetup.description')}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">{t('home.feature.zeroUploads.title')}</p>
                <p className="mt-3 text-base text-[var(--text-secondary)]">{t('home.feature.zeroUploads.description')}</p>
              </div>
              <div className="rounded-3xl bg-slate-900/80 p-5">
                <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">{t('home.feature.modernWorkflows.title')}</p>
                <p className="mt-3 text-base text-[var(--text-secondary)]">{t('home.feature.modernWorkflows.description')}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
