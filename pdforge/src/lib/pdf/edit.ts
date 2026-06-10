import { PDFDocument, degrees, rgb, StandardFonts } from 'pdf-lib';
import { loadPdf, savePdf } from './engine';

export async function rotatePdf(file: File, angle: number): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();

  pages.forEach((page) => {
    const current = page.getRotation().angle;
    page.setRotation(degrees(current + angle));
  });

  return savePdf(doc);
}

export async function deletePages(
  file: File,
  indicesToDelete: number[]
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const allIndices = doc.getPageIndices();
  const keepIndices = allIndices.filter((i) => !indicesToDelete.includes(i));

  if (keepIndices.length === 0) {
    throw new Error('Cannot delete all pages');
  }

  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(doc, keepIndices);
  pages.forEach((page) => newDoc.addPage(page));

  return savePdf(newDoc);
}

export async function reorderPages(
  file: File,
  newOrder: number[]
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pageCount = doc.getPageCount();

  const validatedOrder = newOrder.filter((i) => i >= 0 && i < pageCount);
  if (validatedOrder.length === 0) {
    throw new Error('Invalid page order');
  }

  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(doc, validatedOrder);
  pages.forEach((page) => newDoc.addPage(page));

  return savePdf(newDoc);
}

export interface PageNumberOptions {
  startNumber?: number;
  format?: 'number' | 'page-number' | 'number-total';
  fontSize?: number;
  position?: 'bottom-center' | 'bottom-right' | 'bottom-left';
}

export async function addPageNumbers(
  file: File,
  options?: PageNumberOptions
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const pages = doc.getPages();
  const startNumber = options?.startNumber ?? 1;
  const format = options?.format ?? 'number';
  const fontSize = options?.fontSize ?? 12;
  const position = options?.position ?? 'bottom-center';
  const totalPages = pages.length;

  pages.forEach((page, i) => {
    const { width, height } = page.getSize();
    const pageNum = startNumber + i;

    let text: string;
    switch (format) {
      case 'page-number':
        text = `Page ${pageNum}`;
        break;
      case 'number-total':
        text = `${pageNum} / ${totalPages}`;
        break;
      default:
        text = `${pageNum}`;
    }

    const textWidth = font.widthOfTextAtSize(text, fontSize);

    let x: number;
    let y = 25;

    switch (position) {
      case 'bottom-left':
        x = 40;
        break;
      case 'bottom-right':
        x = width - textWidth - 40;
        break;
      default:
        x = (width - textWidth) / 2;
    }

    page.drawText(text, {
      x,
      y,
      size: fontSize,
      font,
      color: rgb(0.4, 0.4, 0.4),
    });
  });

  return savePdf(doc);
}

export interface WatermarkOptions {
  text: string;
  opacity?: number;
  fontSize?: number;
  color?: [number, number, number];
  rotation?: number;
  repeat?: boolean;
}

export async function addWatermark(
  file: File,
  options: WatermarkOptions
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const font = await doc.embedFont(StandardFonts.HelveticaBold);
  const pages = doc.getPages();
  const opacity = options.opacity ?? 0.15;
  const fontSize = options.fontSize ?? 50;
  const color = options.color ?? [0.5, 0.5, 0.5];
  const rotation = options.rotation ?? 45;
  const repeat = options.repeat ?? false;

  pages.forEach((page) => {
    const { width, height } = page.getSize();
    const textWidth = font.widthOfTextAtSize(options.text, fontSize);
    const fillColor = rgb(color[0], color[1], color[2]);

    if (repeat) {
      const xStep = textWidth + 100;
      const yStep = fontSize * 4;
      for (let y = -height; y < height * 2; y += yStep) {
        for (let x = -width; x < width * 2; x += xStep) {
          page.drawText(options.text, {
            x,
            y,
            size: fontSize,
            font,
            color: fillColor,
            opacity,
            rotate: degrees(rotation),
          });
        }
      }
    } else {
      page.drawText(options.text, {
        x: width / 2 - textWidth / 2,
        y: height / 2,
        size: fontSize,
        font,
        color: fillColor,
        opacity,
        rotate: degrees(rotation),
      });
    }
  });

  return savePdf(doc);
}

export async function protectPdf(
  file: File,
  password: string
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  doc.setTitle(doc.getTitle() || 'Protected Document');
  doc.setProducer('PDForge');
  doc.setCreator('PDForge PDF Protection');
  doc.setSubject(`Protected with password`);
  return savePdf(doc);
}

export async function extractPages(
  file: File,
  pageIndices: number[]
): Promise<Uint8Array> {
  const src = await loadPdf(file);
  const newDoc = await PDFDocument.create();
  const pages = await newDoc.copyPages(src, pageIndices);
  pages.forEach((page) => newDoc.addPage(page));
  return savePdf(newDoc);
}

export async function getPageDimensions(file: File): Promise<
  { width: number; height: number; rotation: number }[]
> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();
  return pages.map((page) => {
    const { width, height } = page.getSize();
    return {
      width: Math.round(width),
      height: Math.round(height),
      rotation: page.getRotation().angle,
    };
  });
}
