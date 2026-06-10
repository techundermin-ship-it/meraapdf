import { PDFDocument } from 'pdf-lib';

export type ExportFormat = 'jpeg' | 'png';

export interface ExportOptions {
  format?: ExportFormat;
  quality?: number;
  scale?: number;
  onProgress?: (current: number, total: number) => void;
}

export async function pdfToImages(
  file: File,
  options?: ExportOptions
): Promise<string[]> {
  const format = options?.format ?? 'jpeg';
  const quality = options?.quality ?? 0.92;
  const scale = options?.scale ?? 2;

  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const images: string[] = [];
  const totalPages = pdf.numPages;

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d');

    if (!ctx) throw new Error('Could not get 2d context');

    await page.render({ canvasContext: ctx, viewport }).promise;

    const mimeType = format === 'png' ? 'image/png' : 'image/jpeg';
    images.push(canvas.toDataURL(mimeType, quality));

    options?.onProgress?.(i, totalPages);
  }

  return images;
}

export async function pdfToImagesAsBlobs(
  file: File,
  options?: ExportOptions
): Promise<Blob[]> {
  const dataUrls = await pdfToImages(file, options);
  return dataUrls.map((dataUrl) => dataUrlToBlob(dataUrl));
}

export async function pdfToImagesAsFiles(
  file: File,
  options?: ExportOptions
): Promise<File[]> {
  const format = options?.format ?? 'jpeg';
  const ext = format === 'png' ? 'png' : 'jpg';
  const baseName = file.name.replace(/\.pdf$/i, '');
  const dataUrls = await pdfToImages(file, options);

  return dataUrls.map((dataUrl, i) => {
    const blob = dataUrlToBlob(dataUrl);
    return new File([blob], `${baseName}_page${i + 1}.${ext}`, {
      type: blob.type,
    });
  });
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, data] = dataUrl.split(',');
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const binary = atob(data);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return new Blob([array], { type: mime });
}
