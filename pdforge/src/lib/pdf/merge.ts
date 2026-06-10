import { PDFDocument } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export async function mergePdfs(
  files: File[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const doc = await loadPdf(files[i]);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
    onProgress?.(i + 1, files.length);
  }

  return savePdf(merged);
}

export async function mergePdfsAtPositions(
  files: { file: File; insertAt?: number }[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const doc = await loadPdf(files[i].file);
    const pages = await merged.copyPages(doc, doc.getPageIndices());

    if (files[i].insertAt !== undefined) {
      let insertIndex = files[i].insertAt!;
      for (const page of pages) {
        merged.insertPage(insertIndex, page);
        insertIndex++;
      }
    } else {
      pages.forEach((page) => merged.addPage(page));
    }

    onProgress?.(i + 1, files.length);
  }

  return savePdf(merged);
}
