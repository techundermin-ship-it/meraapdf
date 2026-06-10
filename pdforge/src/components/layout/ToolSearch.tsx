'use client';

import { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { tools } from '@/lib/tools-config';
import { ToolIcon } from '@/components/tools/ToolIcon';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { useTranslation } from '@/hooks/useTranslation';

export function ToolSearch() {
  const [query, setQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { t } = useTranslation();

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === '/' && document.activeElement?.tagName !== 'INPUT') {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (e.key === 'Escape') {
        inputRef.current?.blur();
        setQuery('');
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const lower = query.toLowerCase();
    return tools.filter(
      (t) =>
        t.name.toLowerCase().includes(lower) ||
        t.description.toLowerCase().includes(lower) ||
        t.category.toLowerCase().includes(lower)
    );
  }, [query]);

  const showResults = isFocused && query.trim().length > 0;

  return (
    <div className="relative max-w-md mx-auto">
      <div
        className={cn(
          'flex items-center gap-2.5 px-4 py-2.5 rounded-xl border transition-all duration-200',
          isFocused
            ? 'border-[var(--accent)] bg-[var(--bg-card)] shadow-lg shadow-[var(--accent)]/5'
            : 'border-[var(--border)] bg-[var(--bg-card)]/50'
        )}
      >
        <Search size={16} className="text-[var(--text-secondary)] shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setTimeout(() => setIsFocused(false), 200)}
          placeholder={t('home.searchPlaceholder')}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-secondary)]/50"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="p-0.5 rounded hover:bg-[var(--bg-primary)] text-[var(--text-secondary)]"
          >
            <X size={14} />
          </button>
        )}
      </div>

      <AnimatePresence>
        {showResults && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full left-0 right-0 mt-2 glass rounded-xl p-2 shadow-xl z-50 max-h-80 overflow-y-auto"
          >
            {results.length === 0 ? (
              <p className="text-sm text-[var(--text-secondary)] text-center py-4">
                No tools found for "{query}"
              </p>
            ) : (
              <div className="space-y-0.5">
                {results.map((tool) => (
                  <Link
                    key={tool.id}
                    href={`/${tool.id}`}
                    onClick={() => {
                      setQuery('');
                      setIsFocused(false);
                    }}
                  >
                    <div className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors cursor-pointer group">
                      <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center text-white', tool.gradient)}>
                        <ToolIcon name={tool.icon} size={16} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium group-hover:text-[var(--accent)] transition-colors">{tool.name}</p>
                        <p className="text-xs text-[var(--text-secondary)] truncate">{tool.description}</p>
                      </div>
                      <span className="text-xs text-[var(--text-secondary)] capitalize px-1.5 py-0.5 rounded bg-[var(--bg-primary)]">
                        {tool.category}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
