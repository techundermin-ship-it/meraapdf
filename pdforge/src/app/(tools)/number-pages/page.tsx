'use client';

import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { addPageNumbers, type PageNumberOptions } from '@/lib/pdf/edit';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Hash, AlignCenter, AlignLeft, AlignRight, Type } from 'lucide-react';

const config: ToolConfig = {
  id: 'number-pages',
  name: 'Page Numbers',
  description: 'Automatically add page numbers to the bottom of every page.',
  icon: 'Hash',
  accept: ['application/pdf'],
  maxFiles: 5,
  color: '#10b981',
  gradient: 'from-emerald-500 to-green-600',
  category: 'edit',
};

type NumberFormat = 'number' | 'page-number' | 'number-total';
type Position = 'bottom-center' | 'bottom-left' | 'bottom-right';

const formatOptions: { value: NumberFormat; label: string; example: string }[] = [
  { value: 'number', label: 'Simple', example: '1' },
  { value: 'page-number', label: 'Labeled', example: 'Page 1' },
  { value: 'number-total', label: 'With total', example: '1 / 10' },
];

const positionOptions: { value: Position; label: string; icon: typeof AlignCenter }[] = [
  { value: 'bottom-left', label: 'Left', icon: AlignLeft },
  { value: 'bottom-center', label: 'Center', icon: AlignCenter },
  { value: 'bottom-right', label: 'Right', icon: AlignRight },
];

const fontSizes = [10, 12, 14, 16, 18, 20];

export default function NumberPagesPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [startNumber, setStartNumber] = useState(1);
  const [format, setFormat] = useState<NumberFormat>('number');
  const [position, setPosition] = useState<Position>('bottom-center');
  const [fontSize, setFontSize] = useState(12);

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');

    const options: PageNumberOptions = {
      startNumber,
      format,
      fontSize,
      position,
    };

    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      setGlobalProgress(Math.round((i / files.length) * 100));
      const numbered = await addPageNumbers(files[i].file, options);
      results.push({
        name: files[i].name.replace(/\.pdf$/i, '_numbered.pdf'),
        data: numbered,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, startNumber, format, fontSize, position, setGlobalProgress]);

  const getPreviewText = (pageNum: number, total: number = 10): string => {
    switch (format) {
      case 'page-number':
        return `Page ${pageNum}`;
      case 'number-total':
        return `${pageNum} / ${total}`;
      default:
        return `${pageNum}`;
    }
  };

  const optionsPanel = (
    <div className="space-y-6">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <Type size={14} className="text-[var(--accent)]" />
          Format
        </label>
        <div className="grid grid-cols-3 gap-3">
          {formatOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setFormat(opt.value)}
              className={cn(
                'flex flex-col items-center gap-1.5 p-4 rounded-xl border transition-all duration-200',
                format === opt.value
                  ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-lg shadow-[var(--accent)]/5'
                  : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
              )}
            >
              <span className="text-lg font-bold font-mono">{opt.example}</span>
              <span className="text-xs text-[var(--text-secondary)]">{opt.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <AlignCenter size={14} className="text-[var(--accent)]" />
          Position
        </label>
        <div className="grid grid-cols-3 gap-3">
          {positionOptions.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setPosition(opt.value)}
                className={cn(
                  'flex flex-col items-center gap-2 py-3 rounded-xl border transition-all duration-200',
                  position === opt.value
                    ? 'border-[var(--accent)] bg-[var(--accent)]/5 text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]/30'
                )}
              >
                <Icon size={16} />
                <span className="text-sm">{opt.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Starting number</label>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setStartNumber(Math.max(1, startNumber - 1))}
            className="w-10 h-10 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center text-lg hover:border-[var(--accent)] transition-colors"
          >
            −
          </button>
          <input
            type="number"
            min={1}
            max={9999}
            value={startNumber}
            onChange={(e) => setStartNumber(Math.max(1, parseInt(e.target.value, 10) || 1))}
            className="w-20 text-center bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm font-mono focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          <button
            type="button"
            onClick={() => setStartNumber(Math.min(9999, startNumber + 1))}
            className="w-10 h-10 rounded-lg bg-[var(--bg-primary)] border border-[var(--border)] flex items-center justify-center text-lg hover:border-[var(--accent)] transition-colors"
          >
            +
          </button>
          <span className="text-sm text-[var(--text-secondary)]">start from</span>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium mb-3">Font size</label>
        <div className="flex gap-2">
          {fontSizes.map((size) => (
            <button
              key={size}
              type="button"
              onClick={() => setFontSize(size)}
              className={cn(
                'flex-1 py-2.5 rounded-lg text-sm font-mono border transition-all duration-200',
                fontSize === size
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]/30'
              )}
            >
              {size}
            </button>
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-[var(--bg-primary)]/50 border border-[var(--border)]/50 p-5">
        <p className="text-xs text-[var(--text-secondary)] mb-4 text-center">Page number preview</p>
        <div className="space-y-3">
          {[1, 2, 3].map((pageNum) => (
            <div key={pageNum} className="relative bg-[var(--bg-card)] border border-[var(--border)] rounded-lg p-6">
              <div className="text-center text-xs text-[var(--text-secondary)]/80 mb-2">Page content area</div>
              <div
                className={cn(
                  'absolute bottom-2 text-[var(--text-secondary)] font-mono',
                  position === 'bottom-left' && 'left-4',
                  position === 'bottom-center' && 'left-1/2 -translate-x-1/2',
                  position === 'bottom-right' && 'right-4'
                )}
                style={{ fontSize: `${Math.max(8, fontSize * 0.8)}px` }}
              >
                {getPreviewText(startNumber + pageNum - 1)}
              </div>
            </div>
          ))}
        </div>
        <p className="text-xs text-[var(--text-secondary)]/40 text-center mt-3">
          Live preview — actual rendering may vary slightly.
        </p>
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
