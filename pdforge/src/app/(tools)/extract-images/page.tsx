'use client';
import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { extractImagesFromPdf } from '@/lib/pdf/extract-images';
import { ToolConfig } from '@/lib/types';
import JSZip from 'jszip';
import { downloadBlob, formatFileSize } from '@/lib/utils';

const config: ToolConfig = {
  id: 'extract-images',
  name: 'Extract Images',
  description: 'Extract embedded images from PDF pages and download them.',
  icon: 'ImagePlus',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#0ea5e9',
  gradient: 'from-sky-500 to-blue-600',
  category: 'edit',
  
};

export default function ExtractImagesPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [images, setImages] = useState<{ name: string; blob: Blob; size: number }[]>([]);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    const extracted = await extractImagesFromPdf(file, (current, total) => setGlobalProgress(Math.round((current / total) * 100)));
    const items = extracted.map((e) => ({ name: e.name, blob: e.data, size: e.data.size }));
    setImages(items);
    setGlobalProgress(100);
    return items.map((i) => ({ name: i.name, data: i.blob, mimeType: 'image/png' }));
  }, [files, setGlobalProgress]);

  const onDownloadAll = async () => {
    if (images.length === 0) return;
    const zip = new JSZip();
    images.forEach((img) => zip.file(img.name, img.blob));
    const content = await zip.generateAsync({ type: 'blob' });
    downloadBlob(content, files[0].name.replace(/\.pdf$/i, '_images.zip'));
  };

  const optionsPanel = (
    <div className="space-y-4">
      {images.length === 0 ? <p className="text-sm text-[var(--text-secondary)]">After processing you'll see extracted images here.</p> : <div className="space-y-2">
        <div className="flex items-center justify-between"><span className="text-sm text-[var(--text-secondary)]">{images.length} images extracted</span><div className="flex gap-2"><button className="btn" onClick={onDownloadAll}>Download ZIP</button></div></div>
        <div className="grid grid-cols-3 gap-2 max-h-[420px] overflow-y-auto">
          {images.map((img) => <div key={img.name} className="rounded overflow-hidden border bg-[var(--bg-primary)]"><img src={URL.createObjectURL(img.blob)} alt={img.name} className="w-full" /><div className="p-2 text-xs text-[var(--text-secondary)]">{img.name} · {formatFileSize(img.size)}</div></div>)}
        </div>
      </div>}
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
