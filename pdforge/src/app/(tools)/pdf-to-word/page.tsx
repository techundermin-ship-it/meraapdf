'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { pdfToDocx } from '@/lib/pdf/convert-docx';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'pdf-to-word',
  name: 'PDF to Word',
  description: 'Convert PDF files to editable Word documents. Preserves text formatting.',
  icon: 'FileText',
  accept: ['application/pdf'],
  maxFiles: 5,
  color: '#2563eb',
  gradient: 'bg-gradient-to-br from-blue-600 to-blue-800',
  category: 'convert',
};

export default function PdfToWordPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Blob; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const blob = await pdfToDocx(files[i].file, (current, total) => {
        setGlobalProgress(Math.round(baseProgress + (current / total) * (100 / files.length)));
      });
      results.push({
        name: files[i].name.replace(/\.pdf$/i, '.docx'),
        data: blob,
        mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
