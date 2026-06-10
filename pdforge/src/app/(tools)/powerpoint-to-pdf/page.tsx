'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { pptxToPdf } from '@/lib/pdf/convert-from-office';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'powerpoint-to-pdf',
  name: 'PowerPoint to PDF',
  description: 'Convert PowerPoint presentations (.pptx) to PDF format.',
  icon: 'MonitorPlay',
  accept: ['.pptx', 'application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  maxFiles: 5,
  color: '#b91c1c',
  gradient: 'bg-gradient-to-br from-red-700 to-rose-800',
  category: 'convert',
};

export default function PowerpointToPdfPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Uint8Array; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const bytes = await pptxToPdf(files[i].file, (progress) => {
        setGlobalProgress(Math.round(baseProgress + (progress / 100) * (100 / files.length)));
      });
      results.push({
        name: files[i].name.replace(/\.pptx$/i, '.pdf'),
        data: bytes,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
