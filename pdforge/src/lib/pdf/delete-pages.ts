import { PDFDocument } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export async function deletePdfPages(file: File, pagesToDelete: number[], onProgress?: (current: number, total: number) => void): Promise<Uint8Array> {
  const srcDoc = await loadPdf(file);
  const totalPages = srcDoc.getPageCount();
  const newDoc = await PDFDocument.create();

  const keepIndices: number[] = [];
  for (let i = 0; i < totalPages; i++) {
    if (!pagesToDelete.includes(i)) keepIndices.push(i);
  }

  if (keepIndices.length === 0) throw new Error('Cannot delete all pages. At least one page must remain.');

  const copiedPages = await newDoc.copyPages(srcDoc, keepIndices);
  for (let i = 0; i < copiedPages.length; i++) {
    newDoc.addPage(copiedPages[i]);
    onProgress?.(i + 1, copiedPages.length);
  }

  newDoc.setTitle(srcDoc.getTitle() || '');
  newDoc.setAuthor(srcDoc.getAuthor() || '');
  newDoc.setProducer('PDForge Page Deletion');
  newDoc.setCreator('PDForge');

  return savePdf(newDoc);
}
