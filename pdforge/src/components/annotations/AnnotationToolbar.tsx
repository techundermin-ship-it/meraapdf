'use client';

import { Highlighter, Underline, Type, Pen, Square, Circle, ArrowRight, MousePointer, FileText, Slash } from 'lucide-react';
import { AnnotationType, annotationColors } from '@/lib/annotations/types';
import { cn } from '@/lib/utils';

interface AnnotationToolbarProps {
  activeTool: AnnotationType | 'select';
  activeColor: string;
  strokeWidth: number;
  onToolChange: (tool: AnnotationType | 'select') => void;
  onColorChange: (color: string) => void;
  onStrokeWidthChange: (width: number) => void;
}

const tools: { type: AnnotationType | 'select'; label: string; icon: any }[] = [
  { type: 'select', label: 'Select', icon: MousePointer },
  { type: 'highlight', label: 'Highlight', icon: Highlighter },
  { type: 'underline', label: 'Underline', icon: Underline },
  { type: 'strikethrough', label: 'Strikethrough', icon: Slash },
  { type: 'sticky-note', label: 'Note', icon: FileText },
  { type: 'freehand', label: 'Draw', icon: Pen },
  { type: 'rectangle', label: 'Rectangle', icon: Square },
  { type: 'ellipse', label: 'Ellipse', icon: Circle },
  { type: 'arrow', label: 'Arrow', icon: ArrowRight },
  { type: 'text-comment', label: 'Text', icon: Type },
];

export function AnnotationToolbar({ activeTool, activeColor, strokeWidth, onToolChange, onColorChange, onStrokeWidthChange }: AnnotationToolbarProps) {
  return (
    <div className="flex flex-col gap-3 p-3 rounded-xl bg-[var(--bg-card)] border border-[var(--border)]">
      <div className="grid grid-cols-5 gap-1.5">
        {tools.map((tool) => {
          const Icon = tool.icon;
          return (
            <button
              key={tool.type}
              onClick={() => onToolChange(tool.type)}
              title={tool.label}
              className={cn(
                'flex flex-col items-center gap-0.5 p-2 rounded-lg text-xs transition-all',
                activeTool === tool.type
                  ? 'bg-[var(--accent)]/15 text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon size={16} />
              <span className="leading-none">{tool.label}</span>
            </button>
          );
        })}
      </div>

      {activeTool !== 'select' && (
        <div className="flex items-center gap-1.5 flex-wrap">
          {annotationColors.map((color) => (
            <button
              key={color}
              onClick={() => onColorChange(color)}
              className={cn(
                'w-5 h-5 rounded-full border-2 transition-all',
                activeColor === color ? 'border-[var(--text-primary)] scale-125' : 'border-transparent'
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      )}

      {activeTool !== 'select' && !['highlight', 'sticky-note', 'text-comment'].includes(activeTool) && (
        <div className="flex items-center gap-2">
          <span className="text-xs text-[var(--text-secondary)] w-8">Size</span>
          <input type="range" min={1} max={8} value={strokeWidth} onChange={(e) => onStrokeWidthChange(parseInt(e.target.value))} className="flex-1 accent-[var(--accent)]" />
          <span className="text-xs text-[var(--text-secondary)] w-4 text-right">{strokeWidth}</span>
        </div>
      )}
    </div>
  );
}
