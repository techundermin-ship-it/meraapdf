import { PDFDocument, rgb, StandardFonts, degrees } from 'pdf-lib';
import { loadPdf } from './engine';
import { Annotation } from './annotations';

export async function burnAnnotations(
  file: File,
  annotations: Annotation[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();

  const helvetica = await doc.embedFont(StandardFonts.Helvetica);
  const helveticaBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const helveticaOblique = await doc.embedFont(StandardFonts.HelveticaOblique);
  const courier = await doc.embedFont(StandardFonts.Courier);

  const fontMap: Record<string, typeof helvetica> = {
    Helvetica: helvetica,
    'Helvetica-Bold': helveticaBold,
    'Helvetica-Oblique': helveticaOblique,
    Courier: courier,
  };

  const byPage = new Map<number, Annotation[]>();
  for (const ann of annotations) {
    const list = byPage.get(ann.pageIndex) || [];
    list.push(ann);
    byPage.set(ann.pageIndex, list);
  }

  const totalPages = pages.length;

  for (const [pageIndex, pageAnnotations] of byPage) {
    const page = pages[pageIndex];
    if (!page) continue;

    const { height: pageHeight } = page.getSize();

    for (const ann of pageAnnotations) {
      const y = pageHeight - ann.y;

      switch (ann.type) {
        case 'text': {
          if (!ann.text) break;
          const font = fontMap[ann.fontFamily || 'Helvetica'] || helvetica;
          const color = hexToRgb(ann.fontColor || '#000000');

          page.drawText(ann.text, {
            x: ann.x,
            y: y - (ann.fontSize || 14),
            size: ann.fontSize || 14,
            font,
            color: rgb(color.r, color.g, color.b),
          });
          break;
        }

        case 'highlight': {
          if (!ann.width || !ann.height) break;
          const color = hexToRgb(ann.color || '#ffff00');
          page.drawRectangle({
            x: ann.x,
            y: y - ann.height,
            width: ann.width,
            height: ann.height,
            color: rgb(color.r, color.g, color.b),
            opacity: ann.opacity ?? 0.3,
          });
          break;
        }

        case 'strikethrough': {
          if (!ann.width) break;
          const color = hexToRgb(ann.color || '#ff0000');
          const lineY = y - (ann.height || 0) / 2;
          page.drawLine({
            start: { x: ann.x, y: lineY },
            end: { x: ann.x + ann.width, y: lineY },
            thickness: 1.5,
            color: rgb(color.r, color.g, color.b),
            opacity: ann.opacity ?? 0.8,
          });
          break;
        }

        case 'underline': {
          if (!ann.width) break;
          const color = hexToRgb(ann.color || '#0000ff');
          const lineY = y - (ann.height || 0) - 2;
          page.drawLine({
            start: { x: ann.x, y: lineY },
            end: { x: ann.x + ann.width, y: lineY },
            thickness: 1.5,
            color: rgb(color.r, color.g, color.b),
            opacity: ann.opacity ?? 0.8,
          });
          break;
        }

        case 'freeform': {
          if (!ann.points || ann.points.length < 2) break;
          const color = hexToRgb(ann.color || '#000000');
          for (let i = 1; i < ann.points.length; i++) {
            page.drawLine({
              start: { x: ann.points[i - 1].x, y: pageHeight - ann.points[i - 1].y },
              end: { x: ann.points[i].x, y: pageHeight - ann.points[i].y },
              thickness: ann.strokeWidth || 2,
              color: rgb(color.r, color.g, color.b),
              opacity: ann.opacity ?? 1,
            });
          }
          break;
        }

        case 'stamp': {
          const stampColor = hexToRgb(ann.stampColor || '#ef4444');
          const stampText = ann.stampText || 'APPROVED';
          const stampFontSize = ann.fontSize || 24;
          const textWidth = helveticaBold.widthOfTextAtSize(stampText, stampFontSize);

          page.drawRectangle({
            x: ann.x - 8,
            y: y - stampFontSize - 8,
            width: textWidth + 16,
            height: stampFontSize + 16,
            borderColor: rgb(stampColor.r, stampColor.g, stampColor.b),
            borderWidth: 3,
            opacity: 0.7,
            rotate: degrees(-12),
          });

          page.drawText(stampText, {
            x: ann.x,
            y: y - stampFontSize,
            size: stampFontSize,
            font: helveticaBold,
            color: rgb(stampColor.r, stampColor.g, stampColor.b),
            opacity: 0.7,
            rotate: degrees(-12),
          });
          break;
        }

        case 'image': {
          if (!ann.imageData) break;
          try {
            const isPng = ann.imageData.startsWith('data:image/png');
            const imageBytes = dataUrlToUint8Array(ann.imageData);
            const image = isPng
              ? await doc.embedPng(imageBytes)
              : await doc.embedJpg(imageBytes);

            const drawWidth = ann.width || 100;
            const drawHeight = ann.height || 100;

            page.drawImage(image, {
              x: ann.x,
              y: y - drawHeight,
              width: drawWidth,
              height: drawHeight,
              opacity: ann.opacity ?? 1,
            });
          } catch {
            // Ignore image embedding failures
          }
          break;
        }
      }
    }

    onProgress?.(pageIndex + 1, totalPages);
  }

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

function dataUrlToUint8Array(dataUrl: string): Uint8Array {
  const base64 = dataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const array = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    array[i] = binary.charCodeAt(i);
  }
  return array;
}
