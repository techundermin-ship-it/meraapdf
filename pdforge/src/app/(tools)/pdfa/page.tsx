'use client';
import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { convertToPdfA, getPdfMetadata } from '@/lib/pdf/pdfa';
import { ToolConfig } from '@/lib/types';
import { formatFileSize } from '@/lib/utils';

const config: ToolConfig = {
  id: 'pdfa',
  name: 'Convert to PDF/A',
  description: 'Convert PDF to a PDF/A-like file suitable for long-term archiving.',
  icon: 'Archive',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#6b7280',
  gradient: 'from-gray-500 to-gray-700',
  category: 'convert',
};

export default function PDFAPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [meta, setMeta] = useState<any>(null);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');

    const metadata = await getPdfMetadata(file);
    setMeta(metadata);

    const bytes = await convertToPdfA(file, (current, total) => setGlobalProgress(Math.round((current / total) * 100)));
    setGlobalProgress(100);
    return [{ name: files[0].name.replace(/\.pdf$/i, '_pdfa.pdf'), data: bytes, mimeType: 'application/pdf' }];
  }, [files, setGlobalProgress]);

  const optionsPanel = meta ? (
    <div className="space-y-2">
      <div className="text-sm text-[var(--text-secondary)]">Title: {meta.title || '—'}</div>
      <div className="text-sm text-[var(--text-secondary)]">Author: {meta.author || '—'}</div>
      <div className="text-sm text-[var(--text-secondary)]">Pages: {meta.pageCount}</div>
      <div className="text-sm text-[var(--text-secondary)]">Size: {formatFileSize(meta.fileSize)}</div>
    </div>
  ) : <div className="text-sm text-[var(--text-secondary)]">No metadata loaded yet. Click Process to inspect and convert.</div>;

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
