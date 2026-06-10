'use client';

import { useCallback } from 'react';
import { splitIntoPages } from '@/lib/pdf';
import { ToolPage } from '@/components/tools/ToolPage';
import { getToolById } from '@/lib/tools-config';
import { useAppStore } from '@/lib/store';

export default function SplitPage() {
  const config = getToolById('split');
  const { files, setGlobalProgress } = useAppStore();

  if (!config) {
    throw new Error('Split tool configuration could not be found.');
  }

  const onProcess = useCallback(async () => {
    if (!files[0]) {
      throw new Error('Please select a PDF file to split.');
    }

    const results = await splitIntoPages(files[0].file, (current, total) => {
      setGlobalProgress(Math.round((current / total) * 100));
    });

    return results.map((item) => ({ name: item.name, data: item.data }));
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} />;
}
