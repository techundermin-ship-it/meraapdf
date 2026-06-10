import { PDFDocument } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export async function flattenPdf(file: File): Promise<Uint8Array> {
  const srcDoc = await loadPdf(file);
  const newDoc = await PDFDocument.create();
  const pageIndices = srcDoc.getPageIndices();
  const copiedPages = await newDoc.copyPages(srcDoc, pageIndices);
  for (const page of copiedPages) {
    newDoc.addPage(page);
  }
  newDoc.setTitle(srcDoc.getTitle() || '');
  newDoc.setAuthor(srcDoc.getAuthor() || '');
  newDoc.setProducer('PDForge Flatten');
  newDoc.setCreator('PDForge');
  return savePdf(newDoc);
}

export async function cropPdf(
  file: File,
  options: {
    pageIndex?: number;
    x: number;
    y: number;
    width: number;
    height: number;
  }[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();

  for (const opt of options) {
    const indices = opt.pageIndex !== undefined ? [opt.pageIndex] : pages.map((_, i) => i);
    for (const idx of indices) {
      const page = pages[idx];
      if (!page) continue;
      page.setMediaBox(opt.x, opt.y, opt.width, opt.height);
      page.setCropBox(opt.x, opt.y, opt.width, opt.height);
      onProgress?.(idx + 1, pages.length);
    }
  }

  return savePdf(doc);
}

export type PageSize = 'A4' | 'Letter' | 'Legal' | 'A3' | 'A5';

const pageSizes: Record<PageSize, [number, number]> = {
  A4: [595.28, 841.89],
  Letter: [612, 792],
  Legal: [612, 1008],
  A3: [841.89, 1190.55],
  A5: [419.53, 595.28],
};

export async function setPdfMetadata(
  file: File,
  metadata: {
    title?: string;
    author?: string;
    subject?: string;
    keywords?: string[];
    creator?: string;
    producer?: string;
  }
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  if (metadata.title !== undefined) doc.setTitle(metadata.title);
  if (metadata.author !== undefined) doc.setAuthor(metadata.author);
  if (metadata.subject !== undefined) doc.setSubject(metadata.subject);
  if (metadata.keywords !== undefined) doc.setKeywords(metadata.keywords);
  if (metadata.creator !== undefined) doc.setCreator(metadata.creator);
  if (metadata.producer !== undefined) doc.setProducer(metadata.producer);
  return savePdf(doc);
}

export async function stripMetadata(file: File): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('');
  doc.setCreator('');
  doc.setCreationDate(new Date(0));
  doc.setModificationDate(new Date(0));
  return savePdf(doc);
}

export async function mergeWithBookmarks(
  files: { file: File; label: string }[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const merged = await PDFDocument.create();

  for (let i = 0; i < files.length; i++) {
    const doc = await loadPdf(files[i].file);
    const pages = await merged.copyPages(doc, doc.getPageIndices());
    pages.forEach((page) => merged.addPage(page));
    onProgress?.(i + 1, files.length);
  }

  return savePdf(merged);
}
