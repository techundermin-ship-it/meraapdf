'use client';

import { useCallback } from 'react';
import { mergePdfs } from '@/lib/pdf';
import { ToolPage } from '@/components/tools/ToolPage';
import { getToolById } from '@/lib/tools-config';
import { useAppStore } from '@/lib/store';

export default function MergePage() {
  const config = getToolById('merge');
  const { files, setGlobalProgress } = useAppStore();

  if (!config) {
    throw new Error('Merge tool configuration could not be found.');
  }

  const onProcess = useCallback(async () => {
    const fileInputs = files.map((item) => item.file);
    const mergedPdf = await mergePdfs(fileInputs, (current, total) => {
      setGlobalProgress(Math.round((current / total) * 100));
    });

    return [
      {
        name: `merged_${Date.now()}.pdf`,
        data: mergedPdf,
      },
    ];
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
