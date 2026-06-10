'use client';

import { useEffect, useRef, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
  PanelLeft,
  Maximize,
  Minimize,
  RotateCw,
  Bookmark,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface PdfReaderProps {
  file: File;
  className?: string;
}

interface SearchResult {
  pageIndex: number;
  text: string;
  position: { x: number; y: number; width: number; height: number };
}

interface BookmarkItem {
  id: string;
  pageIndex: number;
  label: string;
  createdAt: number;
}

export function PdfReader({ file, className }: PdfReaderProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const renderContainerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.5);
  const [rotation, setRotation] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);
  const [sidebarTab, setSidebarTab] = useState<'thumbnails' | 'bookmarks'>('thumbnails');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [currentSearchIdx, setCurrentSearchIdx] = useState(-1);
  const [showSearch, setShowSearch] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [renderedPages, setRenderedPages] = useState<Set<number>>(new Set());
  const [pageInput, setPageInput] = useState('1');
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    async function init() {
      setLoading(true);
      const pdfjsLib = await import('pdfjs-dist');
      pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
      const buffer = await file.arrayBuffer();
      const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
      setPdfDoc(doc);
      setTotalPages(doc.numPages);
      setCurrentPage(1);

      const thumbs: string[] = [];
      const thumbCount = Math.min(doc.numPages, 20);
      for (let i = 1; i <= thumbCount; i++) {
        const page = await doc.getPage(i);
        const viewport = page.getViewport({ scale: 0.3 });
        const canvas = document.createElement('canvas');
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext('2d')!;
        await page.render({ canvasContext: ctx, viewport }).promise;
        thumbs.push(canvas.toDataURL('image/jpeg', 0.5));
      }
      setThumbnails(thumbs);
      setLoading(false);
    }

    init();
    return () => {
      pdfDoc?.destroy?.();
    };
  }, [file]);

  const renderPage = useCallback(
    async (pageNum: number) => {
      if (!pdfDoc || renderedPages.has(pageNum)) return;

      const page = await pdfDoc.getPage(pageNum);
      const viewport = page.getViewport({ scale, rotation });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d')!;
      await page.render({ canvasContext: ctx, viewport }).promise;

      const pageContainer = document.getElementById(`reader-page-${pageNum}`);
      if (pageContainer) {
        const existingCanvas = pageContainer.querySelector('canvas');
        if (existingCanvas) existingCanvas.remove();
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        pageContainer.appendChild(canvas);
      }

      setRenderedPages((prev) => new Set(prev).add(pageNum));
    },
    [pdfDoc, scale, rotation, renderedPages]
  );

  useEffect(() => {
    if (!pdfDoc || !renderContainerRef.current) return;

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const pageNum = parseInt(entry.target.getAttribute('data-page') || '0', 10);
            if (pageNum > 0) {
              renderPage(pageNum);
              setCurrentPage(pageNum);
              setPageInput(String(pageNum));
            }
          }
        });
      },
      {
        root: renderContainerRef.current,
        rootMargin: '200px',
        threshold: 0.1,
      }
    );

    document.querySelectorAll('[data-page]').forEach((el) => {
      observerRef.current?.observe(el);
    });

    return () => observerRef.current?.disconnect();
  }, [pdfDoc, renderPage]);

  useEffect(() => {
    setRenderedPages(new Set());
    const timer = setTimeout(() => {
      document.querySelectorAll('[data-page]').forEach((el) => {
        observerRef.current?.observe(el);
      });
    }, 50);
    return () => clearTimeout(timer);
  }, [scale, rotation]);

  const goToPage = useCallback(
    (num: number) => {
      const clamped = Math.max(1, Math.min(totalPages, num));
      setCurrentPage(clamped);
      setPageInput(String(clamped));
      const el = document.getElementById(`reader-page-${clamped}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    },
    [totalPages]
  );

  const zoomIn = () => setScale((s) => Math.min(4, s + 0.25));
  const zoomOut = () => setScale((s) => Math.max(0.5, s - 0.25));
  const rotate = () => setRotation((r) => (r + 90) % 360);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      containerRef.current?.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  const handleSearch = useCallback(async () => {
    if (!pdfDoc || !searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const results: SearchResult[] = [];
    for (let i = 1; i <= totalPages; i++) {
      const page = await pdfDoc.getPage(i);
      const textContent = await page.getTextContent();
      const text = textContent.items.map((item: any) => item.str).join(' ');
      const lowerText = text.toLowerCase();
      const lowerQuery = searchQuery.toLowerCase();
      let idx = 0;

      while ((idx = lowerText.indexOf(lowerQuery, idx)) !== -1) {
        results.push({
          pageIndex: i,
          text: text.substring(Math.max(0, idx - 20), idx + searchQuery.length + 20),
          position: { x: 0, y: 0, width: 0, height: 0 },
        });
        idx += searchQuery.length;
      }
    }

    setSearchResults(results);
    setCurrentSearchIdx(results.length > 0 ? 0 : -1);
    if (results.length > 0) {
      goToPage(results[0].pageIndex);
    }
  }, [pdfDoc, searchQuery, totalPages, goToPage]);

  const nextSearchResult = () => {
    if (currentSearchIdx < searchResults.length - 1) {
      const next = currentSearchIdx + 1;
      setCurrentSearchIdx(next);
      goToPage(searchResults[next].pageIndex);
    }
  };

  const prevSearchResult = () => {
    if (currentSearchIdx > 0) {
      const prev = currentSearchIdx - 1;
      setCurrentSearchIdx(prev);
      goToPage(searchResults[prev].pageIndex);
    }
  };

  const toggleBookmark = () => {
    setBookmarks((prev) => {
      const exists = prev.find((b) => b.pageIndex === currentPage);
      if (exists) return prev.filter((b) => b.id !== exists.id);
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          pageIndex: currentPage,
          label: `Page ${currentPage}`,
          createdAt: Date.now(),
        },
      ];
    });
  };

  const isBookmarked = bookmarks.some((b) => b.pageIndex === currentPage);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      switch (e.key) {
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          goToPage(currentPage - 1);
          break;
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          goToPage(currentPage + 1);
          break;
        case '+':
        case '=':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            zoomIn();
          }
          break;
        case '-':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            zoomOut();
          }
          break;
        case 'f':
          if (e.ctrlKey || e.metaKey) {
            e.preventDefault();
            setShowSearch(true);
          }
          break;
        case 'Escape':
          setShowSearch(false);
          setSearchQuery('');
          break;
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [currentPage, goToPage]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-[var(--text-secondary)]">Loading PDF...</p>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={cn(
        'flex h-[calc(100vh-120px)] bg-[var(--bg-primary)] rounded-xl overflow-hidden border border-[var(--border)]',
        isFullscreen && 'h-screen rounded-none',
        className
      )}
    >
      <AnimatePresence>
        {showSidebar && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 220, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="border-r border-[var(--border)] bg-[var(--bg-card)] flex flex-col overflow-hidden shrink-0"
          >
            <div className="flex border-b border-[var(--border)]">
              <button
                onClick={() => setSidebarTab('thumbnails')}
                className={cn(
                  'flex-1 py-2.5 text-xs font-medium text-center transition-colors',
                  sidebarTab === 'thumbnails'
                    ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                    : 'text-[var(--text-secondary)]'
                )}
              >
                Pages
              </button>
              <button
                onClick={() => setSidebarTab('bookmarks')}
                className={cn(
                  'flex-1 py-2.5 text-xs font-medium text-center transition-colors',
                  sidebarTab === 'bookmarks'
                    ? 'text-[var(--accent)] border-b-2 border-[var(--accent)]'
                    : 'text-[var(--text-secondary)]'
                )}
              >
                Bookmarks ({bookmarks.length})
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-3 space-y-2">
              {sidebarTab === 'thumbnails' &&
                thumbnails.map((thumb, i) => (
                  <button
                    key={i}
                    onClick={() => goToPage(i + 1)}
                    className={cn(
                      'w-full rounded-lg overflow-hidden border-2 transition-all duration-150',
                      currentPage === i + 1
                        ? 'border-[var(--accent)] shadow-lg shadow-[var(--accent)]/10'
                        : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
                    )}
                  >
                    <img src={thumb} alt={`Page ${i + 1}`} className="w-full" />
                    <div className="py-1 text-xs text-[var(--text-secondary)] text-center bg-[var(--bg-primary)]">
                      {i + 1}
                    </div>
                  </button>
                ))}

              {sidebarTab === 'bookmarks' &&
                (bookmarks.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] text-center py-6">
                    No bookmarks yet. Press the bookmark icon to add one.
                  </p>
                ) : (
                  bookmarks.map((bm) => (
                    <button
                      key={bm.id}
                      onClick={() => goToPage(bm.pageIndex)}
                      className="w-full flex items-center gap-2 p-2.5 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors text-left"
                    >
                      <Bookmark size={14} className="text-amber-400 fill-amber-400 shrink-0" />
                      <span className="text-sm truncate">{bm.label}</span>
                    </button>
                  ))
                ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex items-center gap-1 px-3 py-2 border-b border-[var(--border)] bg-[var(--bg-card)] shrink-0">
          <button
            onClick={() => setShowSidebar(!showSidebar)}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] hover:text-[var(--text-primary)] transition-colors"
            title="Toggle sidebar"
          >
            <PanelLeft size={18} />
          </button>

          <div className="w-px h-5 bg-[var(--border)] mx-1" />

          <button
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage <= 1}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-30 transition-colors"
          >
            <ChevronLeft size={18} />
          </button>

          <div className="flex items-center gap-1.5 text-sm">
            <input
              type="text"
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') goToPage(parseInt(pageInput, 10) || 1);
              }}
              className="w-10 text-center bg-[var(--bg-primary)] border border-[var(--border)] rounded px-1 py-0.5 text-sm font-mono focus:outline-none focus:border-[var(--accent)]"
            />
            <span className="text-[var(--text-secondary)]">/ {totalPages}</span>
          </div>

          <button
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] disabled:opacity-30 transition-colors"
          >
            <ChevronRight size={18} />
          </button>

          <div className="w-px h-5 bg-[var(--border)] mx-1" />

          <button
            onClick={zoomOut}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            title="Zoom out"
          >
            <ZoomOut size={18} />
          </button>
          <span className="text-xs text-[var(--text-secondary)] font-mono w-12 text-center">{Math.round(scale * 100)}%</span>
          <button
            onClick={zoomIn}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            title="Zoom in"
          >
            <ZoomIn size={18} />
          </button>

          <div className="w-px h-5 bg-[var(--border)] mx-1" />

          <button
            onClick={rotate}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            title="Rotate"
          >
            <RotateCw size={18} />
          </button>

          <div className="flex-1" />

          <button
            onClick={() => setShowSearch(!showSearch)}
            className={cn(
              'p-2 rounded-lg transition-colors',
              showSearch ? 'bg-[var(--accent)]/10 text-[var(--accent)]' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
            )}
            title="Search (Ctrl+F)"
          >
            <Search size={18} />
          </button>

          <button
            onClick={toggleBookmark}
            className={cn(
              'p-2 rounded-lg transition-colors',
              isBookmarked ? 'text-amber-400' : 'text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)]'
            )}
            title="Bookmark this page"
          >
            <Bookmark size={18} className={isBookmarked ? 'fill-amber-400' : ''} />
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-colors"
            title="Fullscreen"
          >
            {isFullscreen ? <Minimize size={18} /> : <Maximize size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {showSearch && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-b border-[var(--border)] bg-[var(--bg-card)] overflow-hidden"
            >
              <div className="flex items-center gap-2 px-3 py-2">
                <Search size={14} className="text-[var(--text-secondary)] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter') handleSearch(); }}
                  placeholder="Search text..."
                  className="flex-1 bg-transparent text-sm outline-none placeholder:text-[var(--text-secondary)]/50"
                  autoFocus
                />
                {searchResults.length > 0 && (
                  <span className="text-xs text-[var(--text-secondary)]">
                    {currentSearchIdx + 1}/{searchResults.length}
                  </span>
                )}
                <button onClick={prevSearchResult} disabled={currentSearchIdx <= 0} className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30">
                  <ChevronLeft size={16} />
                </button>
                <button onClick={nextSearchResult} disabled={currentSearchIdx >= searchResults.length - 1} className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)] disabled:opacity-30">
                  <ChevronRight size={16} />
                </button>
                <button onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]); }} className="p-1 rounded text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  <X size={16} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div
          ref={renderContainerRef}
          className="flex-1 overflow-y-auto overflow-x-auto p-6 flex flex-col items-center gap-6"
        >
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
            <div
              key={pageNum}
              id={`reader-page-${pageNum}`}
              data-page={pageNum}
              className="bg-white shadow-xl rounded-sm"
              style={{ minHeight: 400, width: 'fit-content', maxWidth: '100%' }}
            >
              {!renderedPages.has(pageNum) && (
                <div className="flex items-center justify-center" style={{ height: 400, width: 600 }}>
                  <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
