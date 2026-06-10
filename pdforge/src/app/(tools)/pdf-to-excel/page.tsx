'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { pdfToXlsx } from '@/lib/pdf/convert-xlsx';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'pdf-to-excel',
  name: 'PDF to Excel',
  description: 'Extract tables from PDF into editable Excel spreadsheets.',
  icon: 'Table',
  accept: ['application/pdf'],
  maxFiles: 5,
  color: '#059669',
  gradient: 'bg-gradient-to-br from-emerald-600 to-green-700',
  category: 'convert',
};

export default function PdfToExcelPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Blob; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const blob = await pdfToXlsx(files[i].file, (current, total) => {
        setGlobalProgress(Math.round(baseProgress + (current / total) * (100 / files.length)));
      });
      results.push({
        name: files[i].name.replace(/\.pdf$/i, '.xlsx'),
        data: blob,
        mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
