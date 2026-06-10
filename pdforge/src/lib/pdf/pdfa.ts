import { PDFDocument } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export async function convertToPdfA(file: File, onProgress?: (current: number, total: number) => void): Promise<Uint8Array> {
  const srcDoc = await loadPdf(file);
  const newDoc = await PDFDocument.create();
  const indices = srcDoc.getPageIndices();

  onProgress?.(0, indices.length);

  const copiedPages = await newDoc.copyPages(srcDoc, indices);

  for (let i = 0; i < copiedPages.length; i++) {
    newDoc.addPage(copiedPages[i]);
    onProgress?.(i + 1, indices.length);
  }

  const title = srcDoc.getTitle() || '';
  const author = srcDoc.getAuthor() || '';

  newDoc.setTitle(title);
  newDoc.setAuthor(author);
  newDoc.setSubject(srcDoc.getSubject() || '');
  newDoc.setKeywords(srcDoc.getKeywords() || []);
  newDoc.setCreator('PDForge');
  newDoc.setProducer('PDForge PDF/A Converter');

  const now = new Date();
  newDoc.setCreationDate(now);
  newDoc.setModificationDate(now);

  const bytes = await newDoc.save({ useObjectStreams: false, addDefaultPage: false });

  return bytes;
}

export async function getPdfMetadata(file: File): Promise<{
  title: string;
  author: string;
  subject: string;
  keywords: string[];
  creator: string;
  producer: string;
  pageCount: number;
  creationDate: Date | undefined;
  modificationDate: Date | undefined;
  fileSize: number;
}> {
  const doc = await loadPdf(file);
  return {
    title: doc.getTitle() || '',
    author: doc.getAuthor() || '',
    subject: doc.getSubject() || '',
    keywords: doc.getKeywords() || [],
    creator: doc.getCreator() || '',
    producer: doc.getProducer() || '',
    pageCount: doc.getPageCount(),
    creationDate: doc.getCreationDate(),
    modificationDate: doc.getModificationDate(),
    fileSize: file.size,
  };
}
