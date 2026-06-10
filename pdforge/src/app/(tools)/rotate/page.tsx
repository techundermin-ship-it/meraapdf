'use client';

import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { rotatePdf } from '@/lib/pdf/edit';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { RotateCw, RotateCcw, RefreshCw } from 'lucide-react';

const config: ToolConfig = {
  id: 'rotate',
  name: 'Rotate PDF',
  description: 'Rotate all pages in a PDF by 90, 180, or 270 degrees.',
  icon: 'RotateCw',
  accept: ['application/pdf'],
  maxFiles: 10,
  color: '#8b5cf6',
  gradient: 'from-violet-500 to-purple-600',
  category: 'edit',
};

const angles = [
  { value: 90, label: '90°', sublabel: 'Quarter turn right', icon: RotateCw },
  { value: 180, label: '180°', sublabel: 'Upside down', icon: RefreshCw },
  { value: 270, label: '270°', sublabel: 'Quarter turn left', icon: RotateCcw },
] as const;

export default function RotatePage() {
  const { files, setGlobalProgress } = useAppStore();
  const [angle, setAngle] = useState<number>(90);

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');

    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      setGlobalProgress(Math.round((i / files.length) * 100));

      const rotated = await rotatePdf(files[i].file, angle);

      results.push({
        name: files[i].name.replace(/\.pdf$/i, `_rotated${angle}.pdf`),
        data: rotated,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, angle, setGlobalProgress]);

  const optionsPanel = (
    <div className="space-y-5">
      <div>
        <h3 className="text-sm font-medium mb-3">Rotation angle</h3>
        <div className="grid grid-cols-3 gap-3">
          {angles.map((a) => {
            const Icon = a.icon;
            return (
              <button
                key={a.value}
                type="button"
                onClick={() => setAngle(a.value)}
                className={cn(
                  'flex flex-col items-center gap-2.5 p-5 rounded-xl border transition-all duration-200',
                  angle === a.value
                    ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-lg shadow-[var(--accent)]/5'
                    : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
                )}
              >
                <Icon
                  size={28}
                  className={cn(
                    'transition-colors duration-200',
                    angle === a.value ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'
                  )}
                />
                <div className="text-center">
                  <div className="text-lg font-bold">{a.label}</div>
                  <div className="text-xs text-[var(--text-secondary)]">{a.sublabel}</div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-xl bg-[var(--bg-primary)]/50 border border-[var(--border)]/50 p-5">
        <div className="flex items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-1">
            <div className="w-14 h-18 bg-[var(--border)] rounded-md border border-[var(--text-secondary)]/20 transition-transform duration-500 flex items-center justify-center">
              <div className="w-8 h-0.5 bg-[var(--text-secondary)]/30 rounded" />
            </div>
            <span className="text-xs text-[var(--text-secondary)]">Original</span>
          </div>

          <div className="text-[var(--text-secondary)]">→</div>

          <div className="flex flex-col items-center gap-1">
            <div
              className="w-14 h-18 bg-violet-500/10 rounded-md border border-violet-500/30 transition-transform duration-500 flex items-center justify-center"
              style={{ transform: `rotate(${angle}deg)` }}
            >
              <div className="w-8 h-0.5 bg-violet-400/50 rounded" />
            </div>
            <span className="text-xs text-[var(--accent)] font-medium">{angle}°</span>
          </div>
        </div>
        <p className="text-xs text-[var(--text-secondary)] text-center mt-3">
          All pages will be rotated {angle}° clockwise.
        </p>
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
