'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { docxToPdf } from '@/lib/pdf/convert-from-office';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'word-to-pdf',
  name: 'Word to PDF',
  description: 'Convert Word documents (.docx) to PDF format.',
  icon: 'FileType',
  accept: ['.docx', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  maxFiles: 5,
  color: '#1d4ed8',
  gradient: 'bg-gradient-to-br from-blue-700 to-indigo-800',
  category: 'convert',
};

export default function WordToPdfPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const bytes = await docxToPdf(files[i].file, (progress) => {
        setGlobalProgress(Math.round(baseProgress + (progress / 100) * (100 / files.length)));
      });
      results.push({
        name: files[i].name.replace(/\.docx$/i, '.pdf'),
        data: bytes,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
