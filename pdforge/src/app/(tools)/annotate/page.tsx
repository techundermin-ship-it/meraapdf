'use client';

import { useCallback, useState, useEffect, useRef } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { ToolConfig } from '@/lib/types';
import { Annotation, AnnotationType, defaultAnnotationStyles } from '@/lib/annotations/types';
import { saveAnnotations, loadAnnotations } from '@/lib/annotations/storage';
import { burnAnnotations } from '@/lib/annotations/burn';
import { AnnotationToolbar } from '@/components/annotations/AnnotationToolbar';
import { AnnotationCanvas } from '@/components/annotations/AnnotationCanvas';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Trash2 } from 'lucide-react';

const config: ToolConfig = {
  id: 'annotate',
  name: 'Annotate PDF',
  description: 'Add highlights, comments, sticky notes, shapes, and freehand drawings to your PDF.',
  icon: 'Highlighter',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#f59e0b',
  gradient: 'bg-gradient-to-br from-amber-500 to-orange-600',
  category: 'edit',
};

export default function AnnotatePage() {
  const { files, setGlobalProgress } = useAppStore();
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [activeTool, setActiveTool] = useState<AnnotationType | 'select'>('highlight');
  const [activeColor, setActiveColor] = useState('#facc15');
  const [strokeWidth, setStrokeWidth] = useState(2);
  const [currentPage, setCurrentPage] = useState(0);
  const [pages, setPages] = useState<{ index: number; width: number; height: number; thumbnail: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingAnnotation, setEditingAnnotation] = useState<Annotation | null>(null);
  const [documentId, setDocumentId] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    async function load() {
      if (!files[0]) return;
      setLoading(true);

      const docId = `${files[0].name}-${files[0].size}`;
      setDocumentId(docId);

      const saved = await loadAnnotations(docId);
      if (saved.length > 0) setAnnotations(saved);

      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const buffer = await files[0].file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

      const pageData: typeof pages = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 1 });
        const thumbViewport = page.getViewport({ scale: 300 / viewport.width });
        const canvas = document.createElement('canvas');
        canvas.width = thumbViewport.width;
        canvas.height = thumbViewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport: thumbViewport }).promise;
        pageData.push({ index: i - 1, width: viewport.width, height: viewport.height, thumbnail: canvas.toDataURL('image/jpeg', 0.7) });
      }

      setPages(pageData);
      setLoading(false);
    }
    load();
  }, [files]);

  useEffect(() => {
    if (documentId && annotations.length >= 0) {
      const timer = setTimeout(() => {
        saveAnnotations(documentId, annotations);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [annotations, documentId]);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    if (annotations.length === 0) throw new Error('Add at least one annotation');

    const result = await burnAnnotations(file, annotations, (current, total) => {
      setGlobalProgress(Math.round((current / total) * 100));
    });

    setGlobalProgress(100);
    return [
      {
        name: files[0].name.replace(/\.pdf$/i, '_annotated.pdf'),
        data: result,
        mimeType: 'application/pdf',
      },
    ];
  }, [files, annotations, setGlobalProgress]);

  const handleEditAnnotation = (ann: Annotation) => {
    setEditingAnnotation(ann);
  };

  const handleUpdateText = (text: string) => {
    if (editingAnnotation) {
      setAnnotations((prev) => prev.map((a) => a.id === editingAnnotation.id ? { ...a, text, modifiedAt: Date.now() } : a));
    }
  };

  const optionsPanel = loading ? (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
      <span className="ml-3 text-sm text-[var(--text-secondary)]">Loading document...</span>
    </div>
  ) : (
    <div className="space-y-4">
      <AnnotationToolbar activeTool={activeTool} activeColor={activeColor} strokeWidth={strokeWidth} onToolChange={setActiveTool} onColorChange={setActiveColor} onStrokeWidthChange={setStrokeWidth} />

      <div className="flex items-center justify-between">
        <button onClick={() => setCurrentPage((p) => Math.max(0, p - 1))} disabled={currentPage === 0} className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-30 transition-colors"><ChevronLeft size={16} /></button>
        <span className="text-sm text-[var(--text-secondary)]">Page {currentPage + 1} / {pages.length}</span>
        <button onClick={() => setCurrentPage((p) => Math.min(pages.length - 1, p + 1))} disabled={currentPage === pages.length - 1} className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-30 transition-colors"><ChevronRight size={16} /></button>
      </div>

      <div className="flex items-center justify-between text-xs text-[var(--text-secondary)]">
        <span>{annotations.length} annotation{annotations.length !== 1 ? 's' : ''}</span>
        {annotations.length > 0 && (
          <button onClick={() => setAnnotations([])} className="flex items-center gap-1 text-red-400 hover:text-red-300 transition-colors"><Trash2 size={12} /> Clear all</button>
        )}
      </div>

      {editingAnnotation && (
        <div className="p-3 rounded-xl border border-[var(--accent)] bg-[var(--accent)]/5 space-y-2">
          <span className="text-xs font-medium text-[var(--accent)]">Edit {editingAnnotation.type} text</span>
          <textarea autoFocus value={editingAnnotation.text || ''} onChange={(e) => handleUpdateText(e.target.value)} className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] resize-none" rows={3} />
          <button onClick={() => setEditingAnnotation(null)} className="text-xs text-[var(--accent)] hover:underline">Done editing</button>
        </div>
      )}

      {annotations.filter((a) => a.pageIndex === currentPage).length > 0 && (
        <div className="space-y-1 max-h-[200px] overflow-y-auto">
          <h4 className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">This page</h4>
          {annotations.filter((a) => a.pageIndex === currentPage).map((ann) => (
            <div key={ann.id} className="flex items-center gap-2 p-2 rounded-lg hover:bg-[var(--bg-card-hover)] group">
              <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: ann.color }} />
              <span className="text-xs text-[var(--text-secondary)] flex-1 truncate">{ann.type}{ann.text ? `: ${ann.text.substring(0, 30)}` : ''}</span>
              <button onClick={() => setAnnotations((prev) => prev.filter((a) => a.id !== ann.id))} className="p-1 rounded text-[var(--text-secondary)] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={12} /></button>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  const pageContent = pages.length > 0 ? (
    <div ref={containerRef} className="flex flex-col items-center gap-4">
      <div className="relative inline-block" style={{ maxWidth: 700 }}>
        <img src={pages[currentPage].thumbnail} alt={`Page ${currentPage + 1}`} className="w-full" draggable={false} />
        <AnnotationCanvas pageIndex={currentPage} pageWidth={pages[currentPage].width} pageHeight={pages[currentPage].height} annotations={annotations} activeTool={activeTool} activeColor={activeColor} strokeWidth={strokeWidth} author="User" onAnnotationsChange={setAnnotations} onEditAnnotation={handleEditAnnotation} />
      </div>
    </div>
  ) : null;

  return (
    <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel}>
      {pageContent}
    </ToolPage>
  );
}
