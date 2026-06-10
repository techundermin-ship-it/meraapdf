'use client';

import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { ocrPdf, ocrPdfToSearchable, ocrImagesToText, ocrLanguages, type OCRLanguage } from '@/lib/pdf/ocr';
import { ToolConfig } from '@/lib/types';
import { cn } from '@/lib/utils';
import { ScanLine, Globe, FileText, Search } from 'lucide-react';

const config: ToolConfig = {
  id: 'ocr',
  name: 'OCR PDF',
  description: 'Make scanned PDFs searchable and editable with optical character recognition.',
  icon: 'ScanLine',
  accept: ['application/pdf', 'image/jpeg', 'image/png'],
  maxFiles: 10,
  color: '#7c3aed',
  gradient: 'bg-gradient-to-br from-violet-600 to-purple-700',
  category: 'edit',
};

type OutputMode = 'searchable' | 'text';

export default function OcrPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [language, setLanguage] = useState<OCRLanguage>('eng');
  const [outputMode, setOutputMode] = useState<OutputMode>('searchable');

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');

    const pdfFiles = files.filter((f) => f.type === 'application/pdf');
    const imageFiles = files.filter((f) => f.type.startsWith('image/'));
    const results: { name: string; data: Uint8Array | Blob; mimeType: string }[] = [];

    if (pdfFiles.length > 0) {
      for (let i = 0; i < pdfFiles.length; i++) {
        const baseProgress = (i / pdfFiles.length) * 100;
        if (outputMode === 'searchable') {
          const searchablePdf = await ocrPdfToSearchable(
            pdfFiles[i].file,
            language,
            (page, totalPages, pageProgress) => {
              const pageContribution = (page / totalPages) * (100 / pdfFiles.length);
              const progressContribution = (pageProgress / 100) * (100 / pdfFiles.length / totalPages);
              setGlobalProgress(Math.round(baseProgress + pageContribution + progressContribution));
            }
          );
          results.push({
            name: pdfFiles[i].name.replace(/\.pdf$/i, '_searchable.pdf'),
            data: searchablePdf,
            mimeType: 'application/pdf',
          });
        } else {
          const ocrResult = await ocrPdf(
            pdfFiles[i].file,
            language,
            (page, totalPages, pageProgress) => {
              const pageContribution = (page / totalPages) * (100 / pdfFiles.length);
              const progressContribution = (pageProgress / 100) * (100 / pdfFiles.length / totalPages);
              setGlobalProgress(Math.round(baseProgress + pageContribution + progressContribution));
            }
          );
          const textBlob = new Blob([ocrResult.text], { type: 'text/plain' });
          results.push({
            name: pdfFiles[i].name.replace(/\.pdf$/i, '_ocr.txt'),
            data: textBlob,
            mimeType: 'text/plain',
          });
        }
      }
    }

    if (imageFiles.length > 0) {
      const imageResults = await ocrImagesToText(
        imageFiles.map((f) => f.file),
        language,
        (fileNum, total, fileProgress) => {
          setGlobalProgress(Math.round((fileNum / total) * 100));
        }
      );

      for (const result of imageResults) {
        const textBlob = new Blob([result.text], { type: 'text/plain' });
        results.push({
          name: result.fileName.replace(/\.(jpg|jpeg|png)$/i, '_ocr.txt'),
          data: textBlob,
          mimeType: 'text/plain',
        });
      }
    }

    if (results.length === 0) throw new Error('No files could be processed');

    setGlobalProgress(100);
    return results;
  }, [files, language, outputMode, setGlobalProgress]);

  const optionsPanel = (
    <div className="space-y-6">
      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <FileText size={14} className="text-violet-400" />
          Output mode
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            onClick={() => setOutputMode('searchable')}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200',
              outputMode === 'searchable'
                ? 'border-[var(--accent)] bg-[var(--accent)]/5'
                : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
            )}
          >
            <Search size={20} className={outputMode === 'searchable' ? 'text-violet-400' : 'text-[var(--text-secondary)]'} />
            <div>
              <div className="text-sm font-medium">Searchable PDF</div>
              <div className="text-xs text-[var(--text-secondary)]">Adds invisible text layer — PDF looks the same but is searchable</div>
            </div>
          </button>
          <button
            onClick={() => setOutputMode('text')}
            className={cn(
              'flex items-center gap-3 p-4 rounded-xl border text-left transition-all duration-200',
              outputMode === 'text'
                ? 'border-[var(--accent)] bg-[var(--accent)]/5'
                : 'border-[var(--border)] hover:border-[var(--text-secondary)]/30'
            )}
          >
            <FileText size={20} className={outputMode === 'text' ? 'text-violet-400' : 'text-[var(--text-secondary)]'} />
            <div>
              <div className="text-sm font-medium">Plain text (.txt)</div>
              <div className="text-xs text-[var(--text-secondary)]">Extract all recognized text into a text file</div>
            </div>
          </button>
        </div>
      </div>

      <div>
        <label className="flex items-center gap-2 text-sm font-medium mb-3">
          <Globe size={14} className="text-violet-400" />
          OCR language
        </label>
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value as OCRLanguage)}
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors appearance-none cursor-pointer"
        >
          {ocrLanguages.map((lang) => (
            <option key={lang.code} value={lang.code}>
              {lang.name}
            </option>
          ))}
        </select>
        <p className="text-xs text-[var(--text-secondary)] mt-2">
          Select the primary language of your document for best accuracy. First-time use downloads the language model (~3-15MB).
        </p>
      </div>

      <div className="rounded-xl bg-violet-500/5 border border-violet-500/20 p-4">
        <p className="text-xs text-violet-300/80 leading-relaxed">
          <strong>How it works:</strong> PDForge uses Tesseract.js, an open-source OCR engine compiled to WebAssembly.
          All processing happens in your browser — scanned images are never uploaded.
          Accuracy depends on image quality and language complexity.
        </p>
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
