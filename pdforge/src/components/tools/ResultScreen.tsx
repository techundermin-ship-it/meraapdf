'use client';

import { useCallback } from 'react';
import { motion } from 'framer-motion';
import { Download, RotateCcw, CheckCircle2, FileText, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatFileSize, downloadBlob } from '@/lib/utils';
import { WorkflowSuggestions } from './WorkflowSuggestions';
import { ToolId } from '@/lib/types';

interface ResultFile {
  name: string;
  data: Uint8Array | Blob;
  mimeType?: string;
}

interface ResultScreenProps {
  results: ResultFile[];
  toolName: string;
  toolId?: ToolId;
  onReset: () => void;
  compressionRatio?: number;
}

export function ResultScreen({ results, toolName, toolId, onReset, compressionRatio }: ResultScreenProps) {
  const handleDownload = useCallback((result: ResultFile) => {
    const mimeType = result.mimeType || 'application/pdf';
    const blob =
      result.data instanceof Blob
        ? result.data
        : new Blob([result.data], { type: mimeType });
    downloadBlob(blob, result.name);
  }, []);

  const handleDownloadAll = useCallback(() => {
    results.forEach((r, i) => {
      setTimeout(() => handleDownload(r), i * 200);
    });
  }, [results, handleDownload]);

  const totalSize = results.reduce((acc, r) => {
    return acc + (r.data instanceof Blob ? r.data.size : r.data.length);
  }, 0);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="flex flex-col items-center text-center py-12 space-y-8"
    >
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.1 }}
        className="relative"
      >
        <div className="w-24 h-24 rounded-full bg-emerald-500/10 flex items-center justify-center">
          <CheckCircle2 size={48} className="text-emerald-400" />
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.4 }}
          className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-[var(--accent)]/20 flex items-center justify-center"
        >
          <Sparkles size={16} className="text-[var(--accent)]" />
        </motion.div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <h2 className="text-3xl font-bold mb-2">All done!</h2>
        <p className="text-[var(--text-secondary)] max-w-md">
          {toolName} completed successfully. {results.length} file{results.length > 1 ? 's' : ''} ready for download.
        </p>
      </motion.div>

      {(compressionRatio !== undefined || results.length > 0) && (
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="flex items-center gap-6"
        >
          <div className="text-center">
            <p className="text-2xl font-bold text-[var(--accent)]">{results.length}</p>
            <p className="text-xs text-[var(--text-secondary)]">Files</p>
          </div>
          <div className="w-px h-10 bg-[var(--border)]" />
          <div className="text-center">
            <p className="text-2xl font-bold">{formatFileSize(totalSize)}</p>
            <p className="text-xs text-[var(--text-secondary)]">Total size</p>
          </div>
          {compressionRatio !== undefined && compressionRatio > 0 && (
            <>
              <div className="w-px h-10 bg-[var(--border)]" />
              <div className="text-center">
                <p className="text-2xl font-bold text-emerald-400">{compressionRatio}%</p>
                <p className="text-xs text-[var(--text-secondary)]">Smaller</p>
              </div>
            </>
          )}
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="w-full max-w-lg space-y-2"
      >
        {results.map((result, i) => (
          <motion.button
            key={i}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.08 }}
            onClick={() => handleDownload(result)}
            className="glass rounded-xl p-4 w-full flex items-center gap-3 hover:bg-[var(--bg-card-hover)] transition-all duration-200 cursor-pointer group text-left"
          >
            <div className="w-10 h-10 rounded-lg bg-[var(--accent)]/10 flex items-center justify-center shrink-0 group-hover:bg-[var(--accent)]/20 transition-colors">
              <FileText size={18} className="text-[var(--accent)]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium truncate">{result.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                {formatFileSize(result.data instanceof Blob ? result.data.size : result.data.length)}
              </p>
            </div>
            <Download
              size={18}
              className="text-[var(--text-secondary)] group-hover:text-[var(--accent)] transition-colors shrink-0"
            />
          </motion.button>
        ))}
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.6 }}
        className="flex flex-col sm:flex-row items-center gap-3"
      >
        {results.length > 1 && (
          <Button onClick={handleDownloadAll}>
            <Download size={16} className="mr-2" />
            Download All ({results.length} files)
          </Button>
        )}
        <Button variant="ghost" onClick={onReset}>
          <RotateCcw size={14} className="mr-2" />
          Process more files
        </Button>
      </motion.div>
      {toolId && <WorkflowSuggestions currentTool={toolId} />}
    </motion.div>
  );
}
