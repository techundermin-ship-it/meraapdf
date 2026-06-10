'use client';

import { useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { pdfToPptx } from '@/lib/pdf/convert-pptx';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'pdf-to-powerpoint',
  name: 'PDF to PowerPoint',
  description: 'Convert PDF pages into editable PowerPoint slides.',
  icon: 'Presentation',
  accept: ['application/pdf'],
  maxFiles: 5,
  color: '#dc2626',
  gradient: 'bg-gradient-to-br from-red-600 to-orange-700',
  category: 'convert',
};

export default function PdfToPowerpointPage() {
  const { files, setGlobalProgress } = useAppStore();

  const onProcess = useCallback(async () => {
    if (files.length === 0) throw new Error('No files selected');
    const results: { name: string; data: Blob; mimeType: string }[] = [];

    for (let i = 0; i < files.length; i++) {
      const baseProgress = (i / files.length) * 100;
      const blob = await pdfToPptx(files[i].file, {
        onProgress: (current, total) => {
          setGlobalProgress(Math.round(baseProgress + (current / total) * (100 / files.length)));
        },
      });
      results.push({
        name: files[i].name.replace(/\.pdf$/i, '.pptx'),
        data: blob,
        mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
