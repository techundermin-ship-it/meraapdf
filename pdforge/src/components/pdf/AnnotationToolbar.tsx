'use client';

import { type LucideIcon, Type, Highlighter, Strikethrough, Pen, Stamp, Trash2, Undo2, MousePointer } from 'lucide-react';
import { cn } from '@/lib/utils';

export type AnnotationTool = 'select' | 'text' | 'highlight' | 'strikethrough' | 'freeform' | 'stamp' | 'image';

const tools: { id: AnnotationTool; label: string; icon: LucideIcon }[] = [
  { id: 'select', label: 'Select', icon: MousePointer },
  { id: 'text', label: 'Text', icon: Type },
  { id: 'highlight', label: 'Highlight', icon: Highlighter },
  { id: 'strikethrough', label: 'Strikethrough', icon: Strikethrough },
  { id: 'freeform', label: 'Draw', icon: Pen },
  { id: 'stamp', label: 'Stamp', icon: Stamp },
];

const presetColors = ['#000000', '#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#ec4899'];
const stampPresets = ['APPROVED', 'DRAFT', 'CONFIDENTIAL', 'REJECTED', 'SIGNED', 'FINAL'];

interface AnnotationToolbarProps {
  activeTool: AnnotationTool;
  onToolChange: (tool: AnnotationTool) => void;
  activeColor: string;
  onColorChange: (color: string) => void;
  activeFontSize: number;
  onFontSizeChange: (size: number) => void;
  stampText: string;
  onStampTextChange: (text: string) => void;
  onUndo: () => void;
  onClear: () => void;
  annotationCount: number;
}

export function AnnotationToolbar({
  activeTool,
  onToolChange,
  activeColor,
  onColorChange,
  activeFontSize,
  onFontSizeChange,
  stampText,
  onStampTextChange,
  onUndo,
  onClear,
  annotationCount,
}: AnnotationToolbarProps) {
  return (
    <div className="glass rounded-2xl p-4 space-y-4 sticky top-20">
      <div>
        <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-2 uppercase tracking-wider">Tools</h3>
        <div className="grid grid-cols-3 gap-1.5">
          {tools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => onToolChange(tool.id)}
                className={cn(
                  'flex flex-col items-center gap-1 p-2.5 rounded-xl transition-all duration-200 text-xs',
                  activeTool === tool.id
                    ? 'bg-[var(--accent)]/10 text-[var(--accent)] border border-[var(--accent)]/30'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] border border-transparent'
                )}
              >
                <Icon size={18} />
                <span>{tool.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-2 uppercase tracking-wider">Color</h3>
        <div className="flex flex-wrap gap-1.5">
          {presetColors.map((color) => (
            <button
              key={color}
              onClick={() => onColorChange(color)}
              className={cn(
                'w-7 h-7 rounded-full border-2 transition-all duration-200',
                activeColor === color ? 'border-[var(--accent)] scale-110' : 'border-transparent hover:scale-110'
              )}
              style={{ backgroundColor: color }}
            />
          ))}
          <label className="w-7 h-7 rounded-full border-2 border-dashed border-[var(--border)] flex items-center justify-center cursor-pointer hover:border-[var(--accent)] transition-colors overflow-hidden">
            <span className="text-xs">+</span>
            <input
              type="color"
              value={activeColor}
              onChange={(e) => onColorChange(e.target.value)}
              className="absolute opacity-0 w-0 h-0"
            />
          </label>
        </div>
      </div>

      {activeTool === 'text' && (
        <div>
          <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-2 uppercase tracking-wider">Font size</h3>
          <div className="flex gap-1.5">
            {[10, 12, 14, 18, 24, 32].map((size) => (
              <button
                key={size}
                onClick={() => onFontSizeChange(size)}
                className={cn(
                  'flex-1 py-1.5 rounded-lg text-xs font-mono border transition-all',
                  activeFontSize === size
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)]'
                )}
              >
                {size}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTool === 'stamp' && (
        <div>
          <h3 className="text-xs font-medium text-[var(--text-secondary)] mb-2 uppercase tracking-wider">Stamp text</h3>
          <div className="flex flex-wrap gap-1.5 mb-2">
            {stampPresets.map((preset) => (
              <button
                key={preset}
                onClick={() => onStampTextChange(preset)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-medium border transition-all',
                  stampText === preset
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)]'
                )}
              >
                {preset}
              </button>
            ))}
          </div>
          <input
            type="text"
            value={stampText}
            onChange={(e) => onStampTextChange(e.target.value)}
            placeholder="Custom stamp text..."
            className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
          />
        </div>
      )}

      <div className="pt-2 border-t border-[var(--border)] space-y-2">
        <button
          onClick={onUndo}
          disabled={annotationCount === 0}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-40 transition-all"
        >
          <Undo2 size={14} />
          Undo
        </button>
        <button
          onClick={onClear}
          disabled={annotationCount === 0}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-lg text-sm text-red-400 hover:bg-red-500/10 disabled:opacity-40 transition-all"
        >
          <Trash2 size={14} />
          Clear all
        </button>
      </div>

      <p className="text-xs text-[var(--text-secondary)] text-center">
        {annotationCount} annotation{annotationCount !== 1 ? 's' : ''}
      </p>
    </div>
  );
}
