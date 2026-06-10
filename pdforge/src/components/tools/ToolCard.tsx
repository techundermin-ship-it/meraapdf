'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import type { ToolConfig } from '@/lib/types';
import { ToolIcon } from './ToolIcon';
import { cn } from '@/lib/utils';

interface ToolCardProps {
  tool: ToolConfig;
  index: number;
}

export function ToolCard({ tool, index }: ToolCardProps) {
  return (
    <Link
      href={`/${tool.id}`}
      className={cn(
        'group min-h-[170px] overflow-hidden rounded-[28px] border border-slate-800/80 bg-slate-950/80 p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-slate-700/90 hover:bg-slate-900',
        'relative'
      )}
    >
      <div className={cn('absolute inset-x-0 top-0 h-2 rounded-t-[28px] bg-gradient-to-r', tool.gradient)} />
      <div className="relative flex h-full flex-col justify-between gap-6">
        <div>
          <div className={cn('inline-flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-lg bg-gradient-to-br', tool.gradient)}>
            <ToolIcon name={tool.icon} className="h-5 w-5" />
          </div>
          <h3 className="mt-5 text-lg font-semibold text-[var(--text-primary)]">{tool.name}</h3>
          <p className="mt-3 text-sm leading-6 text-[var(--text-secondary)]">{tool.description}</p>
        </div>
        <div className="flex items-center justify-between gap-3">
          <span className="rounded-full bg-white/5 px-3 py-1 text-xs uppercase tracking-[0.3em] text-[var(--accent)]">
            {tool.category.replace(/-/g, ' ')}
          </span>
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-slate-900 text-slate-200 transition group-hover:bg-slate-800">
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
      </div>
    </Link>
  );
}
