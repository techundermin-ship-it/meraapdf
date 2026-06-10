'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { Annotation, AnnotationType, defaultAnnotationStyles } from '@/lib/annotations/types';
import { cn } from '@/lib/utils';

interface AnnotationCanvasProps {
  pageIndex: number;
  pageWidth: number;
  pageHeight: number;
  annotations: Annotation[];
  activeTool: AnnotationType | 'select';
  activeColor: string;
  strokeWidth: number;
  author: string;
  onAnnotationsChange: (annotations: Annotation[]) => void;
  onEditAnnotation?: (annotation: Annotation) => void;
}

export function AnnotationCanvas({ pageIndex, pageWidth, pageHeight, annotations, activeTool, activeColor, strokeWidth, author, onAnnotationsChange, onEditAnnotation }: AnnotationCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [startPos, setStartPos] = useState<{ x: number; y: number } | null>(null);
  const [currentPos, setCurrentPos] = useState<{ x: number; y: number } | null>(null);
  const [freehandPoints, setFreehandPoints] = useState<{ x: number; y: number }[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number } | null>(null);

  const pageAnnotations = annotations.filter((a) => a.pageIndex === pageIndex);

  const normalize = useCallback((clientX: number, clientY: number, rect: DOMRect) => ({ x: (clientX - rect.left) / rect.width, y: (clientY - rect.top) / rect.height }), []);
  const denormalize = useCallback((nx: number, ny: number, rect: DOMRect) => ({ x: nx * rect.width + rect.left, y: ny * rect.height + rect.top }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * window.devicePixelRatio;
    canvas.height = rect.height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);
    ctx.clearRect(0, 0, rect.width, rect.height);

    const toPixelX = (nx: number) => nx * rect.width;
    const toPixelY = (ny: number) => ny * rect.height;

    for (const ann of pageAnnotations) {
      ctx.save();
      ctx.globalAlpha = ann.opacity;

      const px = toPixelX(ann.x);
      const py = toPixelY(ann.y);
      const pw = ann.width * rect.width;
      const ph = ann.height * rect.height;

      switch (ann.type) {
        case 'highlight': {
          ctx.fillStyle = ann.color;
          ctx.fillRect(px, py, pw, ph);
          break;
        }
        case 'underline': {
          ctx.strokeStyle = ann.color;
          ctx.lineWidth = ann.strokeWidth;
          ctx.beginPath();
          ctx.moveTo(px, py + ph);
          ctx.lineTo(px + pw, py + ph);
          ctx.stroke();
          break;
        }
        case 'strikethrough': {
          ctx.strokeStyle = ann.color;
          ctx.lineWidth = ann.strokeWidth;
          ctx.beginPath();
          ctx.moveTo(px, py + ph / 2);
          ctx.lineTo(px + pw, py + ph / 2);
          ctx.stroke();
          break;
        }
        case 'rectangle': {
          ctx.strokeStyle = ann.color;
          ctx.lineWidth = ann.strokeWidth;
          ctx.strokeRect(px, py, pw, ph);
          break;
        }
        case 'ellipse': {
          ctx.strokeStyle = ann.color;
          ctx.lineWidth = ann.strokeWidth;
          ctx.beginPath();
          ctx.ellipse(px + pw / 2, py + ph / 2, pw / 2, ph / 2, 0, 0, Math.PI * 2);
          ctx.stroke();
          break;
        }
        case 'arrow': {
          if (ann.endX !== undefined && ann.endY !== undefined) {
            const ex = toPixelX(ann.endX);
            const ey = toPixelY(ann.endY);
            ctx.strokeStyle = ann.color;
            ctx.lineWidth = ann.strokeWidth;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(ex, ey);
            ctx.stroke();
            const angle = Math.atan2(ey - py, ex - px);
            const headLen = 12;
            ctx.beginPath();
            ctx.moveTo(ex, ey);
            ctx.lineTo(ex - headLen * Math.cos(angle - 0.4), ey - headLen * Math.sin(angle - 0.4));
            ctx.moveTo(ex, ey);
            ctx.lineTo(ex - headLen * Math.cos(angle + 0.4), ey - headLen * Math.sin(angle + 0.4));
            ctx.stroke();
          }
          break;
        }
        case 'freehand': {
          if (ann.points && ann.points.length > 1) {
            ctx.strokeStyle = ann.color;
            ctx.lineWidth = ann.strokeWidth;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            ctx.beginPath();
            ctx.moveTo(toPixelX(ann.points[0].x), toPixelY(ann.points[0].y));
            for (let i = 1; i < ann.points.length; i++) {
              ctx.lineTo(toPixelX(ann.points[i].x), toPixelY(ann.points[i].y));
            }
            ctx.stroke();
          }
          break;
        }
        case 'sticky-note': {
          ctx.fillStyle = '#fde68a';
          ctx.fillRect(px, py, 24, 24);
          ctx.fillStyle = '#92400e';
          ctx.font = 'bold 14px sans-serif';
          ctx.fillText('📝', px + 3, py + 17);
          if (selectedId === ann.id && ann.text) {
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(px + 28, py, 180, 80);
            ctx.strokeStyle = '#d97706';
            ctx.lineWidth = 1;
            ctx.strokeRect(px + 28, py, 180, 80);
            ctx.fillStyle = '#1e1e1e';
            ctx.font = '11px sans-serif';
            const lines = (ann.text || '').split('\n');
            lines.forEach((line, i) => {
              ctx.fillText(line.substring(0, 40), px + 32, py + 16 + i * 14, 172);
            });
          }
          break;
        }
        case 'text-comment': {
          ctx.fillStyle = ann.color;
          ctx.font = `${Math.min(14, Math.max(10, ph * 0.5))}px sans-serif`;
          ctx.fillText(ann.text || '', px, py + ph * 0.7, pw);
          break;
        }
      }

      if (ann.id === selectedId) {
        ctx.globalAlpha = 1;
        ctx.strokeStyle = '#6366f1';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(px - 2, py - 2, pw + 4, ph + 4);
        ctx.setLineDash([]);
      }

      ctx.restore();
    }

    if (isDrawing && startPos && currentPos && activeTool !== 'freehand') {
      const sx = toPixelX(Math.min(startPos.x, currentPos.x));
      const sy = toPixelY(Math.min(startPos.y, currentPos.y));
      const sw = Math.abs(currentPos.x - startPos.x) * rect.width;
      const sh = Math.abs(currentPos.y - startPos.y) * rect.height;

      ctx.save();
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = strokeWidth;
      ctx.globalAlpha = 0.6;
      ctx.setLineDash([3, 3]);

      if (['rectangle', 'highlight', 'underline', 'strikethrough'].includes(activeTool)) {
        ctx.strokeRect(sx, sy, sw, sh);
      } else if (activeTool === 'ellipse') {
        ctx.beginPath();
        ctx.ellipse(sx + sw / 2, sy + sh / 2, sw / 2, sh / 2, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      ctx.restore();
    }

    if (isDrawing && freehandPoints.length > 1 && activeTool === 'freehand') {
      ctx.save();
      ctx.strokeStyle = activeColor;
      ctx.lineWidth = strokeWidth;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.globalAlpha = 0.6;
      ctx.beginPath();
      ctx.moveTo(toPixelX(freehandPoints[0].x), toPixelY(freehandPoints[0].y));
      for (let i = 1; i < freehandPoints.length; i++) {
        ctx.lineTo(toPixelX(freehandPoints[i].x), toPixelY(freehandPoints[i].y));
      }
      ctx.stroke();
      ctx.restore();
    }
  }, [pageAnnotations, selectedId, isDrawing, startPos, currentPos, freehandPoints, activeTool, activeColor, strokeWidth]);

  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    if (activeTool === 'select') {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const pos = normalize(e.clientX, e.clientY, rect);
      const clicked = pageAnnotations.find((ann) => {
        const hitX = pos.x >= ann.x && pos.x <= ann.x + ann.width;
        const hitY = pos.y >= ann.y && pos.y <= ann.y + ann.height;
        return hitX && hitY;
      });
      if (clicked) {
        setSelectedId(clicked.id);
        setDragOffset({ x: pos.x - clicked.x, y: pos.y - clicked.y });
        setIsDrawing(true);
      } else {
        setSelectedId(null);
      }
      return;
    }

    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const pos = normalize(e.clientX, e.clientY, rect);
    setIsDrawing(true);
    setStartPos(pos);
    setCurrentPos(pos);

    if (activeTool === 'freehand') {
      setFreehandPoints([pos]);
    }

    if (activeTool === 'sticky-note' || activeTool === 'text-comment') {
      const newAnn: Annotation = {
        id: crypto.randomUUID(),
        type: activeTool as AnnotationType,
        pageIndex,
        x: pos.x,
        y: pos.y,
        width: activeTool === 'sticky-note' ? 0.05 : 0.15,
        height: activeTool === 'sticky-note' ? 0.04 : 0.03,
        color: activeColor,
        opacity: 1,
        strokeWidth: 0,
        text: activeTool === 'sticky-note' ? 'Click to edit note' : 'Click to add text',
        author,
        createdAt: Date.now(),
        modifiedAt: Date.now(),
      };
      onAnnotationsChange([...annotations, newAnn]);
      setSelectedId(newAnn.id);
      setIsDrawing(false);
      onEditAnnotation?.(newAnn);
    }
  }, [activeTool, activeColor, strokeWidth, pageIndex, author, annotations, pageAnnotations, normalize, onAnnotationsChange, onEditAnnotation]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!isDrawing) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const pos = normalize(e.clientX, e.clientY, rect);

    if (activeTool === 'select' && selectedId && dragOffset) {
      onAnnotationsChange(annotations.map((ann) => ann.id === selectedId ? { ...ann, x: pos.x - dragOffset.x, y: pos.y - dragOffset.y, modifiedAt: Date.now() } : ann));
      return;
    }

    if (activeTool === 'freehand') {
      setFreehandPoints((prev) => [...prev, pos]);
    }

    setCurrentPos(pos);
  }, [isDrawing, activeTool, selectedId, dragOffset, annotations, normalize, onAnnotationsChange]);

  const handleMouseUp = useCallback((e: React.MouseEvent) => {
    if (!isDrawing) return;

    if (activeTool === 'select') {
      setIsDrawing(false);
      setDragOffset(null);
      return;
    }

    if (activeTool === 'freehand' && freehandPoints.length > 2) {
      const newAnn: Annotation = {
        id: crypto.randomUUID(),
        type: 'freehand',
        pageIndex,
        x: Math.min(...freehandPoints.map((p) => p.x)),
        y: Math.min(...freehandPoints.map((p) => p.y)),
        width: Math.max(...freehandPoints.map((p) => p.x)) - Math.min(...freehandPoints.map((p) => p.x)),
        height: Math.max(...freehandPoints.map((p) => p.y)) - Math.min(...freehandPoints.map((p) => p.y)),
        color: activeColor,
        opacity: 1,
        strokeWidth,
        points: freehandPoints,
        author,
        createdAt: Date.now(),
        modifiedAt: Date.now(),
      };
      onAnnotationsChange([...annotations, newAnn]);
    } else if (startPos && currentPos && !['sticky-note', 'text-comment'].includes(activeTool)) {
      const x = Math.min(startPos.x, currentPos.x);
      const y = Math.min(startPos.y, currentPos.y);
      const w = Math.abs(currentPos.x - startPos.x);
      const h = Math.abs(currentPos.y - startPos.y);

      if (w > 0.005 || h > 0.005) {
        const defaults = defaultAnnotationStyles[activeTool as AnnotationType];
        const newAnn: Annotation = {
          id: crypto.randomUUID(),
          type: activeTool as AnnotationType,
          pageIndex,
          x, y,
          width: activeTool === 'arrow' ? 0 : w,
          height: activeTool === 'arrow' ? 0 : h,
          color: activeColor || defaults.color,
          opacity: activeTool === 'highlight' ? 0.35 : 1,
          strokeWidth: strokeWidth || defaults.strokeWidth,
          endX: currentPos.x,
          endY: currentPos.y,
          author,
          createdAt: Date.now(),
          modifiedAt: Date.now(),
        };
        onAnnotationsChange([...annotations, newAnn]);
      }
    }

    setIsDrawing(false);
    setStartPos(null);
    setCurrentPos(null);
    setFreehandPoints([]);
  }, [isDrawing, activeTool, startPos, currentPos, freehandPoints, activeColor, strokeWidth, pageIndex, author, annotations, onAnnotationsChange]);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId && !(e.target instanceof HTMLInputElement)) {
        onAnnotationsChange(annotations.filter((a) => a.id !== selectedId));
        setSelectedId(null);
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [selectedId, annotations, onAnnotationsChange]);

  return (
    <canvas
      ref={canvasRef}
      className={cn('absolute inset-0 w-full h-full', activeTool === 'select' ? 'cursor-default' : 'cursor-crosshair')}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={() => { if (isDrawing) handleMouseUp({} as React.MouseEvent); }}
    />
  );
}
