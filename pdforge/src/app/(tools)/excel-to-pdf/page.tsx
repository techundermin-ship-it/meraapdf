'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { xlsxToPdf } from '@/lib/pdf/convert-from-office';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'excel-to-pdf',
  name: 'Excel to PDF',
  description: 'Convert Excel spreadsheets (.xlsx) to PDF format.',
  icon: 'Sheet',
  accept: ['.xlsx', '.xls', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  maxFiles: 5,
  color: '#047857',
  gradient: 'bg-gradient-to-br from-emerald-700 to-teal-800',
  category: 'convert',
};

export default function ExcelToPdfPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const bytes = await xlsxToPdf(files[i].file, (progress) => {
        setGlobalProgress(Math.round(baseProgress + (progress / 100) * (100 / files.length)));
      });
      results.push({
        name: files[i].name.replace(/\.xlsx?$/i, '.pdf'),
        data: bytes,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
