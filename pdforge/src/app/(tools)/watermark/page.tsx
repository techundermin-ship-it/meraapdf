'use client';

import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { addWatermark } from '@/lib/pdf/edit';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Type, Eye, Maximize, RotateCw, Grid3X3 } from 'lucide-react';

const config: ToolConfig = {
  id: 'watermark',
  name: 'Add Watermark',
  description: 'Stamp a text watermark across every page with custom opacity and size.',
  icon: 'Droplet',
  accept: ['application/pdf'],
  maxFiles: 5,
  color: '#06b6d4',
  gradient: 'from-cyan-500 to-teal-600',
  category: 'edit',
};

const presets = [
  { text: 'DRAFT', opacity: 0.12, fontSize: 60 },
  { text: 'CONFIDENTIAL', opacity: 0.1, fontSize: 45 },
  { text: 'SAMPLE', opacity: 0.15, fontSize: 60 },
  { text: 'DO NOT COPY', opacity: 0.1, fontSize: 40 },
  { text: 'APPROVED', opacity: 0.12, fontSize: 55 },
] as const;

export default function WatermarkPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [text, setText] = useState('CONFIDENTIAL');
  const [opacity, setOpacity] = useState(0.15);
  const [fontSize, setFontSize] = useState(50);
  const [rotation, setRotation] = useState(45);
  const [repeat, setRepeat] = useState(false);

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    if (!text.trim()) throw new Error('Watermark text cannot be empty');

    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      setGlobalProgress(Math.round((i / files.length) * 100));

      const watermarked = await addWatermark(files[i].file, {
        text: text.trim(),
        opacity,
        fontSize,
        rotation,
        repeat,
      });

      results.push({
        name: files[i].name.replace(/\.pdf$/i, '_watermarked.pdf'),
        data: watermarked,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, text, opacity, fontSize, rotation, repeat, setGlobalProgress]);

  const applyPreset = (preset: typeof presets[number]) => {
    setText(preset.text);
    setOpacity(preset.opacity);
    setFontSize(preset.fontSize);
  };

  const optionsPanel = (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="flex items-center gap-2 text-sm font-medium">
          <Type size={14} className="text-[var(--accent)]" />
          Watermark text
        </label>
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter watermark text..."
          maxLength={50}
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm font-semibold tracking-wider focus:outline-none focus:ring-2 focus:ring-[var(--accent)]/30 focus:border-[var(--accent)] transition-all duration-200 placeholder:text-[var(--text-secondary)]/40 placeholder:font-normal placeholder:tracking-normal"
        />
      </div>

      <div>
        <label className="text-sm font-medium mb-2 block">Quick presets</label>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset) => (
            <button
              key={preset.text}
              type="button"
              onClick={() => applyPreset(preset)}
              className={cn(
                'px-3 py-1.5 rounded-lg text-xs font-medium border transition-all duration-200',
                text === preset.text && opacity === preset.opacity && fontSize === preset.fontSize
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]/30'
              )}
            >
              {preset.text}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-2">
            <Eye size={14} className="text-[var(--accent)]" />
            Opacity
          </span>
          <span className="font-mono text-xs text-[var(--text-secondary)]">{Math.round(opacity * 100)}%</span>
        </label>
        <input
          type="range"
          min={5}
          max={50}
          step={1}
          value={opacity * 100}
          onChange={(e) => setOpacity(parseInt(e.target.value, 10) / 100)}
          className="w-full h-1.5 bg-[var(--bg-primary)] rounded-full appearance-none cursor-pointer accent-[var(--accent)]"
        />
        <div className="flex justify-between text-xs text-[var(--text-secondary)]">
          <span>Subtle</span>
          <span>Bold</span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-2">
            <Maximize size={14} className="text-[var(--accent)]" />
            Size
          </span>
          <span className="font-mono text-xs text-[var(--text-secondary)]">{fontSize}pt</span>
        </label>
        <input
          type="range"
          min={20}
          max={80}
          step={2}
          value={fontSize}
          onChange={(e) => setFontSize(parseInt(e.target.value, 10))}
          className="w-full h-1.5 bg-[var(--bg-primary)] rounded-full appearance-none cursor-pointer accent-[var(--accent)]"
        />
        <div className="flex justify-between text-xs text-[var(--text-secondary)]">
          <span>Small</span>
          <span>Large</span>
        </div>
      </div>

      <div className="space-y-2">
        <label className="flex items-center justify-between text-sm font-medium">
          <span className="flex items-center gap-2">
            <RotateCw size={14} className="text-[var(--accent)]" />
            Rotation
          </span>
          <span className="font-mono text-xs text-[var(--text-secondary)]">{rotation}°</span>
        </label>
        <div className="flex flex-wrap gap-2">
          {[0, 30, 45, 60, 90, -45].map((deg) => (
            <button
              key={deg}
              type="button"
              onClick={() => setRotation(deg)}
              className={cn(
                'rounded-xl px-3 py-2 text-xs transition-all duration-200',
                rotation === deg
                  ? 'border border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                  : 'border border-[var(--border)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]/30'
              )}
            >
              {deg}°
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl bg-[var(--bg-primary)]/50 border border-[var(--border)]/50">
        <div className="flex items-center gap-3">
          <Grid3X3 size={16} className="text-[var(--accent)]" />
          <div>
            <div className="text-sm font-medium">Tile watermark</div>
            <div className="text-xs text-[var(--text-secondary)]">Repeat across entire page</div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setRepeat(!repeat)}
          className={cn(
            'w-12 h-7 rounded-full transition-all duration-300 relative',
            repeat ? 'bg-[var(--accent)]' : 'bg-[var(--border)]'
          )}
        >
          <div
            className={cn(
              'w-5 h-5 rounded-full bg-white absolute top-1 transition-transform duration-300 shadow-sm',
              repeat ? 'translate-x-6' : 'translate-x-1'
            )}
          />
        </button>
      </div>

      <div className="rounded-xl bg-[var(--bg-primary)]/50 border border-[var(--border)] p-5">
        <div className="flex items-center justify-center min-h-[120px]">
          <span
            className="select-none whitespace-nowrap text-sm font-bold text-[var(--text-secondary)]"
            style={{
              fontSize: `${Math.max(12, fontSize / 3)}px`,
              opacity,
              transform: `rotate(${rotation}deg)`,
            }}
          >
            {text || 'PREVIEW'}
          </span>
        </div>
        {repeat && (
          <div className="mt-4 grid grid-cols-2 gap-3 text-[var(--text-secondary)] text-xs">
            <div className="rounded-xl bg-[var(--bg-primary)]/80 p-3">Repeated watermark mode is active.</div>
            <div className="rounded-xl bg-[var(--bg-primary)]/80 p-3">Color and rotation are applied to every page.</div>
          </div>
        )}
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
