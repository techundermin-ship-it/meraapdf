'use client';

import Link from 'next/link';
import { toolCategories, tools } from '@/lib/tools-config';
import { CategorySection } from '@/components/layout/CategorySection';
import { HeroSection } from '@/components/layout/HeroSection';
import { PrivacyBanner } from '@/components/layout/PrivacyBanner';
import { ToolSearch } from '@/components/layout/ToolSearch';
import { RecentFiles } from '@/components/layout/RecentFiles';
import { ToolIcon } from '@/components/tools/ToolIcon';

export default function Home() {
  return (
    <main className="mx-auto min-h-[calc(100vh-120px)] max-w-7xl px-6 py-10 sm:px-8">
      <HeroSection />
      <div className="mb-12">
        <ToolSearch />
      </div>
      <div className="max-w-md mx-auto mb-12">
        <RecentFiles />
      </div>
      <div className="grid gap-8 xl:grid-cols-[1.3fr_0.7fr] xl:items-start">
        <section className="space-y-8">
          {toolCategories.map((category) => {
            const categoryTools = tools.filter((tool) => tool.category === category.id);
            return (
              <CategorySection key={category.id} category={category} tools={categoryTools} />
            );
          })}
        </section>

        <aside className="space-y-6">
          <PrivacyBanner />
          <section className="glass rounded-[32px] border border-white/10 p-6 shadow-glow">
            <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">Quick access</p>
            <h2 className="mt-4 text-2xl font-semibold text-slate-100">Popular tools</h2>
            <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">
              Jump straight into the most used PDF workflows without waiting for uploads or hidden tracking.
            </p>
            <div className="mt-6 space-y-4">
              {['merge', 'split', 'compress', 'protect'].map((toolId) => {
                const tool = tools.find((item) => item.id === toolId);
                if (!tool) return null;
                return (
                  <Link
                    key={tool.id}
                    href={`/${tool.id}`}
                    className="group block rounded-3xl border border-slate-800/80 bg-slate-950/80 px-5 py-4 transition hover:border-slate-700 hover:bg-slate-900"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold text-slate-100">{tool.name}</p>
                        <p className="text-sm text-[var(--text-secondary)]">{tool.description}</p>
                      </div>
                      <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-slate-200 shadow-inner">
                        <ToolIcon name={tool.icon} className="h-5 w-5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
