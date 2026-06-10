'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { ProgressRing } from '@/components/ui/progress-ring';

interface ProcessingOverlayProps {
  isVisible: boolean;
  progress: number;
  statusText?: string;
}

const statusMessages = [
  'Reading your files...',
  'Analyzing document structure...',
  'Processing pages...',
  'Applying transformations...',
  'Optimizing output...',
  'Finalizing...',
];

export function ProcessingOverlay({ isVisible, progress, statusText }: ProcessingOverlayProps) {
  const messageIndex = Math.min(
    Math.floor((progress / 100) * statusMessages.length),
    statusMessages.length - 1
  );

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="glass rounded-3xl p-10 flex flex-col items-center gap-6 max-w-sm w-full mx-4"
          >
            <ProgressRing percent={progress} size={100} strokeWidth={8} />

            <div className="text-center space-y-2">
              <motion.p
                key={messageIndex}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-sm font-medium text-[var(--text-primary)]"
              >
                {statusText || statusMessages[messageIndex]}
              </motion.p>
              <p className="text-xs text-[var(--text-secondary)]">
                All processing happens in your browser
              </p>
            </div>

            <div className="w-full h-1 bg-[var(--bg-primary)] rounded-full overflow-hidden">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-600"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.4, ease: 'easeOut' }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
