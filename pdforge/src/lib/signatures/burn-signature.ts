import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { loadPdf } from '@/lib/pdf/engine';
import { SignatureField } from './types';
import { format } from 'date-fns';

export async function burnSignatureFields(
  file: File,
  fields: SignatureField[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const checkmarkFont = await doc.embedFont(StandardFonts.ZapfDingbats);

  const imageCache = new Map<string, { image: any; isPng: boolean }>();

  for (const field of fields) {
    if (field.signatureDataUrl && !imageCache.has(field.signatureDataUrl)) {
      try {
        const isPng = field.signatureDataUrl.startsWith('data:image/png');
        const bytes = dataUrlToBytes(field.signatureDataUrl);
        const image = isPng ? await doc.embedPng(bytes) : await doc.embedJpg(bytes);
        imageCache.set(field.signatureDataUrl, { image, isPng });
      } catch {
        // Skip invalid images
      }
    }
  }

  const byPage = new Map<number, SignatureField[]>();
  for (const field of fields) {
    const list = byPage.get(field.pageIndex) || [];
    list.push(field);
    byPage.set(field.pageIndex, list);
  }

  for (const [pageIndex, pageFields] of byPage) {
    const page = pages[pageIndex];
    if (!page) continue;
    const { height: pageHeight } = page.getSize();

    for (const field of pageFields) {
      const y = pageHeight - field.y - field.height;

      switch (field.type) {
        case 'signature':
        case 'initials': {
          if (!field.signatureDataUrl) break;
          const cached = imageCache.get(field.signatureDataUrl);
          if (!cached) break;
          page.drawImage(cached.image, { x: field.x, y, width: field.width, height: field.height });
          break;
        }

        case 'text': {
          if (!field.value) break;
          const fontSize = Math.min(field.height * 0.6, 14);
          page.drawText(field.value, { x: field.x + 4, y: y + field.height * 0.25, size: fontSize, font, color: rgb(0.1, 0.1, 0.1) });
          break;
        }

        case 'date': {
          const dateStr = field.value || format(new Date(), 'MM/dd/yyyy');
          const fontSize = Math.min(field.height * 0.6, 12);
          page.drawText(dateStr, { x: field.x + 4, y: y + field.height * 0.25, size: fontSize, font, color: rgb(0.1, 0.1, 0.1) });
          break;
        }

        case 'checkbox': {
          page.drawRectangle({
            x: field.x,
            y,
            width: field.width,
            height: field.height,
            borderColor: rgb(0.2, 0.2, 0.2),
            borderWidth: 1.5,
          });
          if (field.value === 'checked') {
            page.drawText('4', {
              x: field.x + 3,
              y: y + 4,
              size: field.height - 6,
              font: checkmarkFont,
              color: rgb(0.1, 0.6, 0.1),
            });
          }
          break;
        }
      }
    }

    onProgress?.(pageIndex + 1, pages.length);
  }

  return doc.save({ useObjectStreams: true });
}

function dataUrlToBytes(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1];
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return array;
}
