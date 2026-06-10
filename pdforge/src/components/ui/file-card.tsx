'use client';

import { motion } from 'framer-motion';
import { X, GripVertical, FileText, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { UploadedFile } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { cn, formatFileSize } from '@/lib/utils';

interface FileCardProps {
  file: UploadedFile;
  index: number;
  showDragHandle?: boolean;
}

export function FileCard({ file, index, showDragHandle = true }: FileCardProps) {
  const { removeFile } = useAppStore();

  const statusConfig = {
    pending: { icon: FileText, color: 'text-[var(--text-secondary)]', bg: 'bg-[var(--text-secondary)]/10' },
    processing: { icon: Loader2, color: 'text-[var(--accent)]', bg: 'bg-[var(--accent)]/10' },
    done: { icon: CheckCircle2, color: 'text-emerald-400', bg: 'bg-emerald-400/10' },
    error: { icon: AlertCircle, color: 'text-red-400', bg: 'bg-red-400/10' },
  };

  const status = statusConfig[file.status];
  const StatusIcon = status.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20, transition: { duration: 0.2 } }}
      transition={{ delay: index * 0.05 }}
      className="glass rounded-xl p-4 flex items-center gap-3 group"
    >
      {showDragHandle && (
        <div className="text-[var(--text-secondary)] opacity-0 group-hover:opacity-60 transition-opacity cursor-grab active:cursor-grabbing">
          <GripVertical size={16} />
        </div>
      )}

      <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center shrink-0', status.bg)}>
        <StatusIcon
          size={18}
          className={cn(status.color, file.status === 'processing' && 'animate-spin')}
        />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium truncate">{file.name}</span>
          {file.pageCount && (
            <span className="text-xs px-1.5 py-0.5 rounded bg-[var(--bg-primary)] text-[var(--text-secondary)]">
              {file.pageCount} pages
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 mt-0.5">
          <span className="text-xs text-[var(--text-secondary)]">{formatFileSize(file.size)}</span>
          {file.status === 'processing' && (
            <span className="text-xs text-[var(--accent)]">{file.progress}%</span>
          )}
          {file.status === 'error' && file.error && (
            <span className="text-xs text-red-400">{file.error}</span>
          )}
        </div>

        {file.status === 'processing' && (
          <div className="mt-2 h-1 bg-[var(--bg-primary)] rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-[var(--accent)] rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${file.progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        )}
      </div>

      <button
        onClick={() => removeFile(file.id)}
        className="opacity-0 group-hover:opacity-100 transition-opacity p-1.5 rounded-lg hover:bg-[var(--bg-primary)] text-[var(--text-secondary)] hover:text-red-400"
        aria-label="Remove file"
      >
        <X size={16} />
      </button>
    </motion.div>
  );
}
