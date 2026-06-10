'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';
import { ToolId } from '@/lib/types';
import { getWorkflowSuggestions } from '@/lib/workflows';
import { ToolIcon } from '@/components/tools/ToolIcon';
import { ArrowRight, Zap } from 'lucide-react';

interface WorkflowSuggestionsProps {
  currentTool: ToolId;
}

export function WorkflowSuggestions({ currentTool }: WorkflowSuggestionsProps) {
  const suggestions = getWorkflowSuggestions(currentTool);

  if (suggestions.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="mt-6"
    >
      <div className="flex items-center gap-2 mb-3">
        <Zap size={14} className="text-[var(--accent)]" />
        <h3 className="text-sm font-medium text-[var(--text-secondary)]">What&apos;s next?</h3>
      </div>

      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion, i) => (
          <motion.div
            key={suggestion.toolId}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 + i * 0.1 }}
          >
            <Link href={`/${suggestion.toolId}`}>
              <button className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl glass hover:glow transition-all duration-200 group">
                <ToolIcon name={suggestion.icon} size={16} className="text-[var(--accent)]" />
                <div className="text-left">
                  <div className="text-sm font-medium group-hover:text-[var(--accent)] transition-colors">
                    {suggestion.label}
                  </div>
                  <div className="text-xs text-[var(--text-secondary)]">
                    {suggestion.reason}
                  </div>
                </div>
                <ArrowRight
                  size={14}
                  className="text-[var(--text-secondary)] group-hover:text-[var(--accent)] group-hover:translate-x-0.5 transition-all ml-1"
                />
              </button>
            </Link>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
