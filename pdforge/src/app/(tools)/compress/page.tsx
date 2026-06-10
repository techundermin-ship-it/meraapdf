'use client';

import { useCallback, useEffect, useState } from 'react';
import { compressPdfDetailed } from '@/lib/pdf';
import { ToolPage } from '@/components/tools/ToolPage';
import { getToolById } from '@/lib/tools-config';
import { useAppStore } from '@/lib/store';

export default function CompressPage() {
  const config = getToolById('compress');
  const { files, setGlobalProgress } = useAppStore();
  const [compressionRatio, setCompressionRatio] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (files.length === 0) {
      setCompressionRatio(undefined);
    }
  }, [files.length]);

  if (!config) {
    throw new Error('Compress tool configuration could not be found.');
  }

  const onProcess = useCallback(async () => {
    if (!files[0]) {
      throw new Error('Please select a PDF file to compress.');
    }

    const result = await compressPdfDetailed(files[0].file, 'medium', (progress) => {
      setGlobalProgress(Math.round(progress));
    });

    setCompressionRatio(result.ratio);

    return [
      {
        name: `${files[0].name.replace(/\.pdf$/i, '')}_compressed.pdf`,
        data: result.data,
      },
    ];
  }, [files, setGlobalProgress]);

  return <ToolPage config={config} onProcess={onProcess} compressionRatio={compressionRatio} />;
}
