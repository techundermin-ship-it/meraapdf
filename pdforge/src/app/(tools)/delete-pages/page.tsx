'use client';
import { useCallback, useState, useEffect } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { deletePdfPages } from '@/lib/pdf/delete-pages';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Trash2 } from 'lucide-react';

const config: ToolConfig = {
  id: 'delete-pages',
  name: 'Delete Pages',
  description: 'Select and remove specific pages from a PDF document.',
  icon: 'Trash2',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#ef4444',
  gradient: 'from-red-500 to-red-700',
  category: 'organize',
};

export default function DeletePagesPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [pages, setPages] = useState<{ index: number; thumbnail: string }[]>([]);
  const [selectedPages, setSelectedPages] = useState<Set<number>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPages() {
      if (!files[0]) return;
      setLoading(true);
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const buffer = await files[0].file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

      const pageData: { index: number; thumbnail: string }[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 150 / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;
        pageData.push({ index: i - 1, thumbnail: canvas.toDataURL('image/jpeg', 0.6) });
      }

      setPages(pageData);
      setLoading(false);
    }
    loadPages();
  }, [files]);

  const togglePage = (index: number) => setSelectedPages((prev) => { const next = new Set(prev); if (next.has(index)) next.delete(index); else next.add(index); return next; });

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    if (selectedPages.size === 0) throw new Error('Select at least one page to delete');

    const pagesToDelete = Array.from(selectedPages).sort((a, b) => a - b);
    const result = await deletePdfPages(file, pagesToDelete, (current, total) => setGlobalProgress(Math.round((current / total) * 100)));

    setGlobalProgress(100);
    return [{ name: files[0].name.replace(/\.pdf$/i, '_pages_deleted.pdf'), data: result, mimeType: 'application/pdf' }];
  }, [files, selectedPages, setGlobalProgress]);

  const optionsPanel = loading ? (
    <div className="flex items-center justify-center py-12"><div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" /><span className="ml-3 text-sm text-[var(--text-secondary)]">Loading pages...</span></div>
  ) : (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-sm text-[var(--text-secondary)]">{selectedPages.size} of {pages.length} pages selected for deletion</span>
        <div className="flex gap-2">
          <button onClick={() => setSelectedPages(new Set(pages.map((_, i) => i)))} className="text-xs text-red-400 hover:text-red-300">Select all</button>
          <button onClick={() => setSelectedPages(new Set())} className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]">Clear</button>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 max-h-[500px] overflow-y-auto">
        {pages.map((page) => {
          const isSelected = selectedPages.has(page.index);
          return (
            <button key={page.index} onClick={() => togglePage(page.index)} className={cn('relative rounded-lg overflow-hidden border-2 transition-all', isSelected ? 'border-red-500 ring-2 ring-red-500/30' : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30')}>
              <img src={page.thumbnail} alt={`Page ${page.index + 1}`} className="w-full" />
              <div className={cn('absolute inset-0 flex items-center justify-center transition-all', isSelected ? 'bg-red-500/30' : 'bg-transparent')}>{isSelected && <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center"><Trash2 size={14} className="text-white" /></div>}</div>
              <div className="py-1 text-xs text-center bg-[var(--bg-primary)]">{page.index + 1}</div>
            </button>
          );
        })}
      </div>

      {selectedPages.size > 0 && <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-3"><p className="text-xs text-red-300/80"><strong>Warning:</strong> This will permanently remove {selectedPages.size} page{selectedPages.size !== 1 ? 's' : ''} from the document. This action cannot be undone.</p></div>}
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
