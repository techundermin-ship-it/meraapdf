import { PDFDocument } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export interface SplitRange {
  start: number;
  end: number;
}

export async function splitPdf(
  file: File,
  ranges: SplitRange[],
  onProgress?: (current: number, total: number) => void
): Promise<{ name: string; data: Uint8Array }[]> {
  const src = await loadPdf(file);
  const baseName = file.name.replace(/\.pdf$/i, '');
  const results: { name: string; data: Uint8Array }[] = [];

  for (let i = 0; i < ranges.length; i++) {
    const { start, end } = ranges[i];
    const doc = await PDFDocument.create();
    const indices: number[] = [];

    for (let p = start; p <= end; p++) {
      indices.push(p);
    }

    const pages = await doc.copyPages(src, indices);
    pages.forEach((page) => doc.addPage(page));

    results.push({
      name: `${baseName}_part${i + 1}_pages${start + 1}-${end + 1}.pdf`,
      data: await savePdf(doc),
    });

    onProgress?.(i + 1, ranges.length);
  }

  return results;
}

export async function splitIntoPages(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<{ name: string; data: Uint8Array }[]> {
  const src = await loadPdf(file);
  const count = src.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '');
  const results: { name: string; data: Uint8Array }[] = [];

  for (let i = 0; i < count; i++) {
    const doc = await PDFDocument.create();
    const [page] = await doc.copyPages(src, [i]);
    doc.addPage(page);

    results.push({
      name: `${baseName}_page${i + 1}.pdf`,
      data: await savePdf(doc),
    });

    onProgress?.(i + 1, count);
  }

  return results;
}

export async function splitBySize(
  file: File,
  maxPagesPerFile: number,
  onProgress?: (current: number, total: number) => void
): Promise<{ name: string; data: Uint8Array }[]> {
  const src = await loadPdf(file);
  const totalPages = src.getPageCount();
  const baseName = file.name.replace(/\.pdf$/i, '');
  const results: { name: string; data: Uint8Array }[] = [];
  const totalChunks = Math.ceil(totalPages / maxPagesPerFile);

  for (let chunk = 0; chunk < totalChunks; chunk++) {
    const start = chunk * maxPagesPerFile;
    const end = Math.min(start + maxPagesPerFile - 1, totalPages - 1);
    const doc = await PDFDocument.create();
    const indices: number[] = [];

    for (let p = start; p <= end; p++) {
      indices.push(p);
    }

    const pages = await doc.copyPages(src, indices);
    pages.forEach((page) => doc.addPage(page));

    results.push({
      name: `${baseName}_chunk${chunk + 1}.pdf`,
      data: await savePdf(doc),
    });

    onProgress?.(chunk + 1, totalChunks);
  }

  return results;
}

export function parsePageRanges(input: string, maxPage: number): SplitRange[] {
  const ranges: SplitRange[] = [];
  const parts = input
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  for (const part of parts) {
    if (part.includes('-')) {
      const [startStr, endStr] = part.split('-').map((s) => s.trim());
      const start = Math.max(1, parseInt(startStr, 10));
      const end = Math.min(maxPage, parseInt(endStr, 10) || start);
      if (start <= end) {
        ranges.push({ start: start - 1, end: end - 1 });
      }
    } else {
      const page = parseInt(part, 10);
      if (page >= 1 && page <= maxPage) {
        ranges.push({ start: page - 1, end: page - 1 });
      }
    }
  }

  return ranges;
}
