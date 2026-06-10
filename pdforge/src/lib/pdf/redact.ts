import { PDFDocument, rgb } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export interface RedactionRegion {
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

export async function redactPdf(
  file: File,
  regions: RedactionRegion[],
  fillColor: string = '#000000',
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();
  const color = hexToRgb(fillColor);

  const byPage = new Map<number, RedactionRegion[]>();
  for (const region of regions) {
    const list = byPage.get(region.pageIndex) || [];
    list.push(region);
    byPage.set(region.pageIndex, list);
  }

  const totalPages = pages.length;

  for (const [pageIndex, pageRegions] of byPage) {
    const page = pages[pageIndex];
    if (!page) continue;
    const { height: pageHeight } = page.getSize();

    for (const region of pageRegions) {
      page.drawRectangle({
        x: region.x,
        y: pageHeight - region.y - region.height,
        width: region.width,
        height: region.height,
        color: rgb(color.r, color.g, color.b),
        opacity: 1,
      });
    }

    onProgress?.(pageIndex + 1, totalPages);
  }

  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('PDForge Redaction');
  doc.setCreator('PDForge');

  return savePdf(doc);
}

export async function redactText(
  file: File,
  searchTerms: string[],
  caseSensitive: boolean = false,
  fillColor: string = '#000000',
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const renderDoc = await pdfjsLib.getDocument({ data: buffer }).promise;
  const doc = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const pages = doc.getPages();
  const color = hexToRgb(fillColor);
  const totalPages = pages.length;

  for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
    const pdfPage = await renderDoc.getPage(pageIndex + 1);
    const viewport = pdfPage.getViewport({ scale: 1 });
    const textContent = await pdfPage.getTextContent();

    const items = textContent.items.filter((item: any): item is any => 'str' in item);

    const page = pages[pageIndex];
    const { height: pageHeight } = page.getSize();

    for (const item of items) {
      const text = caseSensitive ? item.str : item.str.toLowerCase();
      const matches = searchTerms.some((term) => {
        const searchTerm = caseSensitive ? term : term.toLowerCase();
        return text.includes(searchTerm);
      });

      if (matches && item.width > 0 && item.height > 0) {
        const tx = item.transform[4];
        const ty = item.transform[5];
        const textWidth = item.width || item.str.length * (item.transform[0] || 10);
        const textHeight = item.transform[3] || item.height || 12;
        const pdfY = pageHeight - ty;

        page.drawRectangle({
          x: tx - 1,
          y: pdfY - 2,
          width: textWidth + 2,
          height: textHeight + 4,
          color: rgb(color.r, color.g, color.b),
          opacity: 1,
        });
      }
    }

    onProgress?.(pageIndex + 1, totalPages);
  }

  doc.setTitle('');
  doc.setAuthor('');
  doc.setSubject('');
  doc.setKeywords([]);
  doc.setProducer('PDForge Text Redaction');
  doc.setCreator('PDForge');

  return doc.save({ useObjectStreams: true });
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return { r: 0, g: 0, b: 0 };
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255,
  };
}
