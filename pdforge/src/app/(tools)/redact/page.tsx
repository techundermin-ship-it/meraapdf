'use client';
import { useCallback, useState, useEffect } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { redactPdf, redactText, type RedactionRegion } from '@/lib/pdf/redact';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Eraser, Search, Square } from 'lucide-react';

const config: ToolConfig = {
  id: 'redact',
  name: 'Redact PDF',
  description: 'Permanently remove sensitive content by drawing redaction regions or searching text.',
  icon: 'Eraser',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#1e1e1e',
  gradient: 'bg-gradient-to-br from-gray-700 to-gray-900',
  category: 'security',
};

type RedactionMode = 'region' | 'text';

export default function RedactPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [mode, setMode] = useState<RedactionMode>('text');
  const [searchTerms, setSearchTerms] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [fillColor, setFillColor] = useState('#000000');
  const [regions, setRegions] = useState<RedactionRegion[]>([]);
  const [pages, setPages] = useState<{ index: number; thumbnail: string }[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawStart, setDrawStart] = useState<{ x: number; y: number; pageIndex: number } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPages() {
      if (!files[0]) return;
      setLoading(true);
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const buffer = await files[0].file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;

      const thumbs: { index: number; thumbnail: string }[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const viewport = page.getViewport({ scale: 200 / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;
        thumbs.push({ index: i - 1, thumbnail: canvas.toDataURL('image/png') });
      }
      setPages(thumbs);
      setLoading(false);
    }
    loadPages();
  }, [files]);

  const handleRegionStart = (pageIndex: number, e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setDrawStart({ x, y, pageIndex });
    setIsDrawing(true);
  };

  const handleRegionEnd = (pageIndex: number, e: React.MouseEvent) => {
    if (!isDrawing || !drawStart || drawStart.pageIndex !== pageIndex) return;
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const endX = e.clientX - rect.left;
    const endY = e.clientY - rect.top;

    const region: RedactionRegion = {
      pageIndex,
      x: Math.min(drawStart.x, endX),
      y: Math.min(drawStart.y, endY),
      width: Math.abs(endX - drawStart.x),
      height: Math.abs(endY - drawStart.y),
    };

    if (region.width > 5 && region.height > 5) {
      setRegions((prev) => [...prev, region]);
    }

    setIsDrawing(false);
    setDrawStart(null);
  };

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');

    let result: Uint8Array;

    if (mode === 'region') {
      if (regions.length === 0) throw new Error('Draw at least one redaction region');
      result = await redactPdf(file, regions, fillColor, (current, total) => {
        setGlobalProgress(Math.round((current / total) * 100));
      });
    } else {
      const terms = searchTerms.split(',').map((t) => t.trim()).filter(Boolean);
      if (terms.length === 0) throw new Error('Enter at least one search term');
      result = await redactText(file, terms, caseSensitive, fillColor, (current, total) => {
        setGlobalProgress(Math.round((current / total) * 100));
      });
    }

    setGlobalProgress(100);
    return [
      {
        name: files[0].name.replace(/\.pdf$/i, '_redacted.pdf'),
        data: result,
        mimeType: 'application/pdf',
      },
    ];
  }, [files, mode, regions, searchTerms, caseSensitive, fillColor, setGlobalProgress]);

  const optionsPanel = loading ? (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
      <span className="ml-3 text-sm text-[var(--text-secondary)]">Loading pages...</span>
    </div>
  ) : (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => setMode('text')}
          className={cn(
            'flex items-center gap-2.5 p-4 rounded-xl border text-left transition-all',
            mode === 'text'
              ? 'border-[var(--accent)] bg-[var(--accent)]/5'
              : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
          )}
        >
          <Search size={18} className={mode === 'text' ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'} />
          <div>
            <div className="text-sm font-medium">Search & Redact</div>
            <div className="text-xs text-[var(--text-secondary)]">Find and redact specific text</div>
          </div>
        </button>
        <button
          onClick={() => setMode('region')}
          className={cn(
            'flex items-center gap-2.5 p-4 rounded-xl border text-left transition-all',
            mode === 'region'
              ? 'border-[var(--accent)] bg-[var(--accent)]/5'
              : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
          )}
        >
          <Square size={18} className={mode === 'region' ? 'text-[var(--accent)]' : 'text-[var(--text-secondary)]'} />
          <div>
            <div className="text-sm font-medium">Draw Regions</div>
            <div className="text-xs text-[var(--text-secondary)]">Manually mark areas to redact</div>
          </div>
        </button>
      </div>

      {mode === 'text' && (
        <div className="space-y-3">
          <input
            type="text"
            value={searchTerms}
            onChange={(e) => setSearchTerms(e.target.value)}
            placeholder="Enter terms separated by commas (e.g. SSN, phone, email)"
            className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
          />
          <label className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
            <input type="checkbox" checked={caseSensitive} onChange={(e) => setCaseSensitive(e.target.checked)} className="accent-[var(--accent)]" />
            Case sensitive matching
          </label>
        </div>
      )}

      {mode === 'region' && (
        <div className="space-y-3">
          <p className="text-xs text-[var(--text-secondary)]">
            Click and drag on pages to draw redaction rectangles. {regions.length} region{regions.length !== 1 ? 's' : ''} placed.
          </p>
          {regions.length > 0 && (
            <button onClick={() => setRegions([])} className="text-xs text-red-400 hover:text-red-300 transition-colors">
              Clear all regions
            </button>
          )}

          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {pages.map((pg) => (
              <div key={pg.index} className="flex flex-col items-center">
                <span className="text-xs text-[var(--text-secondary)] mb-1">Page {pg.index + 1}</span>
                <div
                  className="relative border border-[var(--border)] rounded-lg overflow-hidden cursor-crosshair"
                  style={{ maxWidth: 400 }}
                  onMouseDown={(e) => handleRegionStart(pg.index, e)}
                  onMouseUp={(e) => handleRegionEnd(pg.index, e)}
                >
                  <img src={pg.thumbnail} alt="" className="w-full" draggable={false} />
                  {regions
                    .filter((r) => r.pageIndex === pg.index)
                    .map((r, i) => (
                      <div
                        key={i}
                        className="absolute bg-red-600/50 border-2 border-red-500 cursor-pointer hover:bg-red-600/70 transition-colors"
                        style={{ left: r.x, top: r.y, width: r.width, height: r.height }}
                        onClick={(e) => {
                          e.stopPropagation();
                          setRegions((prev) => prev.filter((_, idx) => idx !== prev.indexOf(r)));
                        }}
                        title="Click to remove"
                      />
                    ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex items-center gap-3">
        <span className="text-sm text-[var(--text-secondary)]">Redaction color:</span>
        <div className="flex gap-1.5">
          {['#000000', '#ffffff', '#ef4444', '#3b82f6'].map((c) => (
            <button
              key={c}
              onClick={() => setFillColor(c)}
              className={cn(
                'w-7 h-7 rounded-full border-2 transition-all',
                fillColor === c ? 'border-[var(--accent)] scale-110' : 'border-transparent'
              )}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </div>

      <div className="rounded-xl bg-red-500/5 border border-red-500/20 p-4">
        <p className="text-xs text-red-300/80 leading-relaxed">
          <strong>Warning:</strong> Redaction is permanent. The redacted content is visually obscured and metadata is stripped.
          Always verify the redacted PDF before sharing.
        </p>
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
