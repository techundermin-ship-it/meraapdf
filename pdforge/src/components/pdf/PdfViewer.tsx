'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { Annotation, Point } from '@/lib/pdf/annotations';
import { cn } from '@/lib/utils';

interface PdfViewerProps {
  file: File;
  annotations: Annotation[];
  activeTool: string | null;
  activeColor: string;
  activeFontSize: number;
  onAddAnnotation: (annotation: Annotation) => void;
  onUpdateAnnotation: (id: string, updates: Partial<Annotation>) => void;
  onDeleteAnnotation: (id: string) => void;
}

interface RenderedPage {
  pageIndex: number;
  canvas: HTMLCanvasElement;
  width: number;
  height: number;
}

export function PdfViewer({
  file,
  annotations,
  activeTool,
  activeColor,
  activeFontSize,
  onAddAnnotation,
  onUpdateAnnotation,
  onDeleteAnnotation,
}: PdfViewerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [loading, setLoading] = useState(true);
  const [scale, setScale] = useState(1.5);
  const [drawingPoints, setDrawingPoints] = useState<Point[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [selectedAnnotation, setSelectedAnnotation] = useState<string | null>(null);
  const [editingText, setEditingText] = useState<string | null>(null);

  useEffect(() => {
    async function renderPages() {
      setLoading(true);
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

      const buffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
      const rendered: RenderedPage[] = [];

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;
        rendered.push({
          pageIndex: i - 1,
          canvas,
          width: viewport.width,
          height: viewport.height,
        });
      }

      setPages(rendered);
      setLoading(false);
    }

    renderPages();
  }, [file, scale]);

  const getRelativePosition = useCallback((e: React.MouseEvent, pageIndex: number): Point => {
    const pageEl = document.getElementById(`page-${pageIndex}`);
    if (!pageEl) return { x: 0, y: 0 };
    const rect = pageEl.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  }, []);

  const handlePageClick = useCallback(
    (e: React.MouseEvent, pageIndex: number) => {
      if (!activeTool) return;
      const pos = getRelativePosition(e, pageIndex);

      if (activeTool === 'text') {
        onAddAnnotation({
          id: crypto.randomUUID(),
          type: 'text',
          pageIndex,
          x: pos.x,
          y: pos.y,
          text: '',
          fontSize: activeFontSize,
          fontColor: activeColor,
          fontFamily: 'Helvetica',
        });
      } else if (activeTool === 'highlight') {
        onAddAnnotation({
          id: crypto.randomUUID(),
          type: 'highlight',
          pageIndex,
          x: pos.x,
          y: pos.y,
          width: 200,
          height: 24,
          color: activeColor,
          opacity: 0.3,
        });
      } else if (activeTool === 'stamp') {
        onAddAnnotation({
          id: crypto.randomUUID(),
          type: 'stamp',
          pageIndex,
          x: pos.x,
          y: pos.y,
          stampText: 'APPROVED',
          stampColor: activeColor,
          fontSize: 24,
        });
      }
    },
    [activeTool, activeColor, activeFontSize, getRelativePosition, onAddAnnotation]
  );

  const handleMouseDown = useCallback(
    (e: React.MouseEvent, pageIndex: number) => {
      if (activeTool !== 'freeform') return;
      setIsDrawing(true);
      const pos = getRelativePosition(e, pageIndex);
      setDrawingPoints([pos]);
    },
    [activeTool, getRelativePosition]
  );

  const handleMouseMove = useCallback(
    (e: React.MouseEvent, pageIndex: number) => {
      if (!isDrawing || activeTool !== 'freeform') return;
      const pos = getRelativePosition(e, pageIndex);
      setDrawingPoints((prev) => [...prev, pos]);
    },
    [isDrawing, activeTool, getRelativePosition]
  );

  const handleMouseUp = useCallback(
    (pageIndex: number) => {
      if (!isDrawing || drawingPoints.length < 2) {
        setIsDrawing(false);
        setDrawingPoints([]);
        return;
      }

      onAddAnnotation({
        id: crypto.randomUUID(),
        type: 'freeform',
        pageIndex,
        x: 0,
        y: 0,
        points: drawingPoints,
        color: activeColor,
        strokeWidth: 2,
        opacity: 1,
      });

      setIsDrawing(false);
      setDrawingPoints([]);
    },
    [isDrawing, drawingPoints, activeColor, onAddAnnotation]
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
        <span className="ml-3 text-sm text-[var(--text-secondary)]">Rendering pages...</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => setScale((s) => Math.max(0.5, s - 0.25))}
          className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-sm hover:border-[var(--accent)] transition-colors"
        >
          −
        </button>
        <span className="text-sm font-mono text-[var(--text-secondary)] w-16 text-center">
          {Math.round(scale * 100)}%
        </span>
        <button
          onClick={() => setScale((s) => Math.min(3, s + 0.25))}
          className="px-3 py-1.5 rounded-lg bg-[var(--bg-card)] border border-[var(--border)] text-sm hover:border-[var(--accent)] transition-colors"
        >
          +
        </button>
      </div>

      <div ref={containerRef} className="space-y-6 overflow-x-auto">
        {pages.map((page) => {
          const pageAnnotations = annotations.filter((a) => a.pageIndex === page.pageIndex);

          return (
            <div key={page.pageIndex} className="flex flex-col items-center">
              <span className="text-xs text-[var(--text-secondary)] mb-2">Page {page.pageIndex + 1}</span>
              <div
                id={`page-${page.pageIndex}`}
                className="relative border border-[var(--border)] rounded-lg overflow-hidden shadow-lg"
                style={{ width: page.width, height: page.height }}
                onClick={(e) => handlePageClick(e, page.pageIndex)}
                onMouseDown={(e) => handleMouseDown(e, page.pageIndex)}
                onMouseMove={(e) => handleMouseMove(e, page.pageIndex)}
                onMouseUp={() => handleMouseUp(page.pageIndex)}
              >
                <canvas
                  ref={(el) => {
                    if (el) {
                      const ctx = el.getContext('2d');
                      if (ctx) {
                        el.width = page.canvas.width;
                        el.height = page.canvas.height;
                        ctx.drawImage(page.canvas, 0, 0);
                      }
                    }
                  }}
                  className="absolute inset-0"
                />

                <svg className="absolute inset-0 pointer-events-none" width={page.width} height={page.height}>
                  {pageAnnotations.map((ann) => {
                    switch (ann.type) {
                      case 'highlight':
                        return (
                          <rect
                            key={ann.id}
                            x={ann.x}
                            y={ann.y}
                            width={ann.width || 200}
                            height={ann.height || 20}
                            fill={ann.color || '#ffff00'}
                            opacity={ann.opacity || 0.3}
                            className="cursor-pointer pointer-events-auto"
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedAnnotation(ann.id);
                            }}
                          />
                        );
                      case 'freeform':
                        if (!ann.points || ann.points.length < 2) return null;
                        return (
                          <path
                            key={ann.id}
                            d={ann.points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')}
                            stroke={ann.color || '#000'}
                            strokeWidth={ann.strokeWidth || 2}
                            fill="none"
                            opacity={ann.opacity || 1}
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        );
                      default:
                        return null;
                    }
                  })}

                  {isDrawing && drawingPoints.length > 1 && (
                    <path
                      d={drawingPoints.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')}
                      stroke={activeColor}
                      strokeWidth={2}
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  )}
                </svg>

                <div className="absolute inset-0">
                  {pageAnnotations
                    .filter((ann) => ann.type === 'text' || ann.type === 'stamp')
                    .map((ann) => (
                      <div
                        key={ann.id}
                        className={cn(
                          'absolute cursor-move',
                          ann.type === 'stamp' && 'pointer-events-auto',
                          selectedAnnotation === ann.id && 'ring-2 ring-[var(--accent)] rounded'
                        )}
                        style={{
                          left: ann.x,
                          top: ann.y,
                          fontSize: ann.fontSize || 14,
                          color: ann.type === 'stamp' ? ann.stampColor : ann.fontColor,
                          fontWeight: ann.type === 'stamp' ? 'bold' : 'normal',
                          transform: ann.type === 'stamp' ? 'rotate(-12deg)' : undefined,
                          border: ann.type === 'stamp' ? `2px solid ${ann.stampColor || '#ef4444'}` : undefined,
                          padding: ann.type === 'stamp' ? '4px 12px' : undefined,
                          opacity: ann.type === 'stamp' ? 0.7 : 1,
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAnnotation(ann.id);
                          if (ann.type === 'text') setEditingText(ann.id);
                        }}
                      >
                        {editingText === ann.id && ann.type === 'text' ? (
                          <input
                            autoFocus
                            type="text"
                            value={ann.text || ''}
                            onChange={(e) => onUpdateAnnotation(ann.id, { text: e.target.value })}
                            onBlur={() => setEditingText(null)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') setEditingText(null);
                              if ((e.key === 'Delete' || e.key === 'Backspace') && !ann.text) {
                                onDeleteAnnotation(ann.id);
                              }
                            }}
                            className="bg-transparent border-none outline-none min-w-[60px] text-sm"
                            style={{ fontSize: ann.fontSize || 14, color: ann.fontColor || '#000' }}
                            placeholder="Type here..."
                          />
                        ) : (
                          <span className="select-none pointer-events-auto text-sm">
                            {ann.type === 'text' ? ann.text || 'Click to type...' : ann.stampText}
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
