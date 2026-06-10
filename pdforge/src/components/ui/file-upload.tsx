'use client';

import { useCallback, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Upload, FileUp } from 'lucide-react';
import { useAppStore } from '@/lib/store';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  accept: string[];
  maxFiles: number;
  label?: string;
}

export function FileUpload({ accept, maxFiles, label }: FileUploadProps) {
  const { files, addFiles } = useAppStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const remaining = maxFiles - files.length;

  const handleFiles = useCallback(
    (fileList: FileList | null) => {
      if (!fileList) return;
      const accepted = Array.from(fileList)
        .filter((f) => accept.some((a) => f.type === a || f.name.toLowerCase().endsWith(a.replace('*', ''))))
        .slice(0, remaining);
      if (accepted.length > 0) addFiles(accepted);
    },
    [accept, remaining, addFiles]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleClick = () => inputRef.current?.click();

  const acceptString = accept.join(',');

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      onClick={handleClick}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        'relative cursor-pointer rounded-3xl border-2 border-dashed transition-all duration-300 py-24 px-8 text-center',
        'hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/5',
        isDragging
          ? 'border-[var(--accent)] bg-[var(--accent)]/10 scale-[1.02] shadow-2xl shadow-[var(--accent)]/10'
          : 'border-[var(--border)] bg-[var(--bg-card)]/50'
      )}
    >
      <input
        ref={inputRef}
        type="file"
        accept={acceptString}
        multiple={maxFiles > 1}
        onChange={(e) => handleFiles(e.target.files)}
        className="hidden"
      />

      <motion.div
        animate={isDragging ? { scale: 1.1, y: -8 } : { scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className="flex flex-col items-center gap-4"
      >
        <div
          className={cn(
            'w-16 h-16 rounded-2xl flex items-center justify-center transition-colors duration-300',
            isDragging ? 'bg-[var(--accent)]/20' : 'bg-[var(--bg-card)]'
          )}
        >
          {isDragging ? (
            <FileUp size={28} className="text-[var(--accent)]" />
          ) : (
            <Upload size={28} className="text-[var(--text-secondary)]" />
          )}
        </div>

        <div>
          <p className="text-lg font-semibold mb-1">
            {isDragging ? 'Drop files here' : label || 'Drop files here or click to browse'}
          </p>
          <p className="text-sm text-[var(--text-secondary)]">
            {maxFiles === 1
              ? `Accepted: ${accept.map((a) => a.split('/')[1]?.toUpperCase()).join(', ')}`
              : `Up to ${maxFiles} files • ${accept.map((a) => a.split('/')[1]?.toUpperCase()).join(', ')}`}
          </p>
        </div>
      </motion.div>

      {isDragging && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 rounded-3xl border-2 border-[var(--accent)] animate-pulse-glow pointer-events-none"
        />
      )}
    </motion.div>
  );
}
