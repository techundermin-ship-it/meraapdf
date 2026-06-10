'use client';

import { ReactNode, useCallback, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, RotateCcw, Trash2, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { useAppStore } from '@/lib/store';
import { ToolConfig } from '@/lib/types';
import { FileUpload } from '@/components/ui/file-upload';
import { FileCard } from '@/components/ui/file-card';
import { Button } from '@/components/ui/button';
import { ProcessingOverlay } from './ProcessingOverlay';
import { ResultScreen } from './ResultScreen';
import { cn } from '@/lib/utils';

interface ProcessResult {
  name: string;
  data: Uint8Array | Blob;
  mimeType?: string;
}

interface ToolPageProps {
  config: ToolConfig;
  onProcess: () => Promise<ProcessResult[]>;
  optionsPanel?: ReactNode;
  children?: ReactNode;
  showPageThumbnails?: boolean;
  compressionRatio?: number;
}

export function ToolPage({
  config,
  onProcess,
  optionsPanel,
  compressionRatio,
}: ToolPageProps) {
  const { files, clearFiles, isProcessing, setProcessing, globalProgress, setGlobalProgress } =
    useAppStore();

  const [results, setResults] = useState<ProcessResult[]>([]);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasFiles = files.length > 0;
  const canProcess = hasFiles && !isProcessing;

  useEffect(() => {
    document.title = `PDForge — ${config.name}`;
  }, [config.name]);

  const handleProcess = useCallback(async () => {
    if (!canProcess) return;

    setProcessing(true);
    setGlobalProgress(0);
    setDone(false);
    setError(null);

    try {
      const res = await onProcess();
      setResults(res);
      setDone(true);
      setGlobalProgress(100);
    } catch (err: any) {
      console.error('Processing failed:', err);
      setError(err?.message || 'Something went wrong during processing. Please try again.');
    } finally {
      setProcessing(false);
    }
  }, [canProcess, onProcess, setProcessing, setGlobalProgress]);

  const handleReset = useCallback(() => {
    clearFiles();
    setResults([]);
    setDone(false);
    setError(null);
    setGlobalProgress(0);
  }, [clearFiles, setGlobalProgress]);

  return (
    <div className="min-h-[calc(100vh-80px)] flex flex-col">
      <ProcessingOverlay isVisible={isProcessing} progress={globalProgress} />

      <div className="max-w-5xl mx-auto w-full px-4 sm:px-6 pt-6 sm:pt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors mb-6 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          All Tools
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-4 mb-2"
        >
          <div className={cn('w-14 h-14 rounded-2xl flex items-center justify-center text-white shadow-lg bg-gradient-to-br', config.gradient)}>
            <Sparkles size={26} />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{config.name}</h1>
            <p className="text-[var(--text-secondary)] text-sm sm:text-base">{config.description}</p>
          </div>
        </motion.div>
      </div>

      <div className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-6 py-6 sm:py-8">
        <AnimatePresence mode="wait">
          {!hasFiles && !done && !error && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              <FileUpload accept={config.accept} maxFiles={config.maxFiles} />
            </motion.div>
          )}

          {hasFiles && !done && !error && (
            <motion.div
              key="editor"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-lg font-semibold">
                    {files.length} file{files.length > 1 ? 's' : ''} selected
                  </h2>
                  <Button variant="ghost" size="sm" onClick={handleReset}>
                    <Trash2 size={14} className="mr-1.5" />
                    Clear all
                  </Button>
                </div>

                <AnimatePresence>
                  <div className="space-y-2">
                    {files.map((file, i) => (
                      <FileCard key={file.id} file={file} index={i} />
                    ))}
                  </div>
                </AnimatePresence>
              </div>

              {config.maxFiles > 1 && files.length < config.maxFiles && (
                <div>
                  <FileUpload accept={config.accept} maxFiles={config.maxFiles} label="Add more files" />
                </div>
              )}

              {optionsPanel && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="glass rounded-2xl p-5 sm:p-6"
                >
                  {optionsPanel}
                </motion.div>
              )}

              {children && (
                <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }} className="mt-6">
                  {children}
                </motion.div>
              )}

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center gap-3"
              >
                <Button
                  onClick={handleProcess}
                  disabled={!canProcess}
                  loading={isProcessing}
                  size="lg"
                  className="flex-1 sm:flex-none sm:min-w-[200px]"
                >
                  <Sparkles size={18} className="mr-2" />
                  {isProcessing ? 'Processing...' : config.name}
                </Button>
                <Button variant="secondary" size="lg" onClick={handleReset}>
                  <RotateCcw size={18} />
                </Button>
              </motion.div>

              {isProcessing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="glass rounded-2xl p-5"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-2 h-2 rounded-full bg-[var(--accent)] animate-pulse" />
                    <span className="text-sm font-medium">Processing your files...</span>
                    <span className="text-sm text-[var(--text-secondary)] ml-auto font-mono">
                      {globalProgress}%
                    </span>
                  </div>
                  <div className="h-1.5 bg-[var(--bg-primary)] rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
                      initial={{ width: 0 }}
                      animate={{ width: `${globalProgress}%` }}
                      transition={{ duration: 0.3, ease: 'easeOut' }}
                    />
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center text-center py-16 space-y-6"
            >
              <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center">
                <AlertTriangle size={36} className="text-red-400" />
              </div>
              <div>
                <h2 className="text-2xl font-bold mb-2">Processing failed</h2>
                <p className="text-[var(--text-secondary)] max-w-md">{error}</p>
              </div>
              <Button variant="secondary" onClick={handleReset}>
                <RotateCcw size={14} className="mr-2" />
                Try again
              </Button>
            </motion.div>
          )}

          {done && !error && (
            <motion.div key="results" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ResultScreen
                results={results}
                toolName={config.name}
                toolId={config.id}
                onReset={handleReset}
                compressionRatio={compressionRatio}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-[var(--accent)]/20 to-transparent" />
    </div>
  );
}
