import { PDFDocument } from 'pdf-lib';
import { loadPdf } from './engine';

export type CompressionLevel = 'low' | 'medium' | 'high';

export interface CompressionResult {
  data: Uint8Array;
  originalSize: number;
  compressedSize: number;
  ratio: number;
}

export async function compressPdf(
  file: File,
  level: CompressionLevel = 'medium'
): Promise<Uint8Array> {
  const doc = await loadPdf(file);

  const objectsPerTick = level === 'high' ? 50 : level === 'medium' ? 100 : 200;

  const bytes = await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick,
  });

  if (bytes.length >= file.size) {
    const buffer = await file.arrayBuffer();
    return new Uint8Array(buffer);
  }

  return bytes;
}

export async function compressPdfDetailed(
  file: File,
  level: CompressionLevel = 'medium',
  onProgress?: (progress: number) => void
): Promise<CompressionResult> {
  onProgress?.(10);

  const doc = await loadPdf(file);
  onProgress?.(30);

  const objectsPerTick = level === 'high' ? 50 : level === 'medium' ? 100 : 200;

  const bytes = await doc.save({
    useObjectStreams: true,
    addDefaultPage: false,
    objectsPerTick,
  });
  onProgress?.(80);

  let result: Uint8Array;
  if (bytes.length >= file.size) {
    const buffer = await file.arrayBuffer();
    result = new Uint8Array(buffer);
  } else {
    result = bytes;
  }

  onProgress?.(100);

  return {
    data: result,
    originalSize: file.size,
    compressedSize: result.length,
    ratio: getCompressionRatio(file.size, result.length),
  };
}

export function getCompressionRatio(original: number, compressed: number): number {
  if (original === 0) return 0;
  return Math.round((1 - compressed / original) * 100);
}
