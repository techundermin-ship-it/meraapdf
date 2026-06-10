'use client';

import { motion } from 'framer-motion';
import type { ToolConfig } from '@/lib/types';
import { ToolCard } from '@/components/tools/ToolCard';

interface CategorySectionProps {
  category: {
    id: string;
    title: string;
    description: string;
    icon: string;
  };
  tools: ToolConfig[];
}

export function CategorySection({ category, tools }: CategorySectionProps) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
      className="glass rounded-[32px] border border-white/10 p-6 shadow-glow"
    >
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.35em] text-[var(--accent)]">{category.title}</p>
          <h2 className="mt-3 text-2xl font-semibold text-[var(--text-primary)]">{category.title}</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">{category.description}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {tools.map((tool, index) => (
          <ToolCard key={tool.id} tool={tool} index={index} />
        ))}
      </div>
    </motion.section>
  );
}
