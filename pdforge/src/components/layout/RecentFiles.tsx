'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, FileText, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { getRecentFiles, clearRecentFiles, type RecentFile } from '@/lib/recent-files';
import { formatFileSize, cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

export function RecentFiles() {
  const [files, setFiles] = useState<RecentFile[]>([]);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getRecentFiles(10).then((f) => {
      setFiles(f);
      setLoading(false);
    });
  }, []);

  const handleClear = async () => {
    await clearRecentFiles();
    setFiles([]);
  };

  if (loading || files.length === 0) return null;

  const displayed = isExpanded ? files : files.slice(0, 3);

  return (
    <div className="glass rounded-2xl p-5 mt-6">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Clock size={14} className="text-[var(--accent)]" />
          <h3 className="text-sm font-medium">Recent files</h3>
        </div>
        <button
          onClick={handleClear}
          className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-colors"
          title="Clear history"
        >
          <Trash2 size={13} />
        </button>
      </div>

      <div className="space-y-1.5">
        <AnimatePresence>
          {displayed.map((file, i) => (
            <motion.div
              key={file.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors group"
            >
              <div className="w-8 h-8 rounded-lg bg-[var(--bg-primary)] flex items-center justify-center shrink-0">
                <FileText size={14} className="text-[var(--text-secondary)]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium truncate">{file.name}</p>
                <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                  <span>{formatFileSize(file.size)}</span>
                  <span>·</span>
                  <span>{formatDistanceToNow(file.timestamp, { addSuffix: true })}</span>
                </div>
              </div>
              <span className="text-xs text-[var(--text-secondary)] px-1.5 py-0.5 rounded bg-[var(--bg-primary)] capitalize">
                {file.toolUsed}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {files.length > 3 && (
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="w-full flex items-center justify-center gap-1 mt-3 py-1.5 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          {isExpanded ? (
            <>
              Show less <ChevronUp size={12} />
            </>
          ) : (
            <>
              Show {files.length - 3} more <ChevronDown size={12} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
