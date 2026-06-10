import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';
import { loadPdf, savePdf } from '@/lib/pdf/engine';
import { Annotation } from './types';

export async function burnAnnotations(
  file: File,
  annotations: Annotation[],
  onProgress?: (current: number, total: number) => void
): Promise<Uint8Array> {
  const doc = await loadPdf(file);
  const pages = doc.getPages();
  const helvetica = await doc.embedFont(StandardFonts.Helvetica);

  const byPage = new Map<number, Annotation[]>();
  for (const ann of annotations) {
    const list = byPage.get(ann.pageIndex) || [];
    list.push(ann);
    byPage.set(ann.pageIndex, list);
  }

  const hexToRgb = (hex: string) => {
    const h = hex.replace('#', '');
    return {
      r: parseInt(h.substring(0, 2), 16) / 255,
      g: parseInt(h.substring(2, 4), 16) / 255,
      b: parseInt(h.substring(4, 6), 16) / 255,
    };
  };

  for (const [pageIndex, pageAnnotations] of byPage) {
    const page = pages[pageIndex];
    if (!page) continue;
    const { width: pageW, height: pageH } = page.getSize();

    for (const ann of pageAnnotations) {
      const color = hexToRgb(ann.color);
      const fillColor = rgb(color.r, color.g, color.b);

      // Convert normalized coords to page coords
      const px = ann.x * pageW;
      const py = ann.y * pageH;
      const pw = ann.width * pageW;
      const ph = ann.height * pageH;

      // PDF y-axis is bottom-up; canvas is top-down
      const pdfY = pageH - py - ph;

      switch (ann.type) {
        case 'highlight': {
          page.drawRectangle({ x: px, y: pdfY, width: pw, height: ph, color: fillColor, opacity: ann.opacity });
          break;
        }

        case 'underline': {
          page.drawLine({ start: { x: px, y: pdfY }, end: { x: px + pw, y: pdfY }, thickness: ann.strokeWidth, color: fillColor });
          break;
        }

        case 'strikethrough': {
          const midY = pdfY + ph / 2;
          page.drawLine({ start: { x: px, y: midY }, end: { x: px + pw, y: midY }, thickness: ann.strokeWidth, color: fillColor });
          break;
        }

        case 'rectangle': {
          page.drawRectangle({ x: px, y: pdfY, width: pw, height: ph, borderColor: fillColor, borderWidth: ann.strokeWidth, opacity: ann.opacity });
          break;
        }

        case 'ellipse': {
          const cx = px + pw / 2;
          const cy = pdfY + ph / 2;
          const rx = pw / 2;
          const ry = ph / 2;
          const steps = 36;
          for (let i = 0; i < steps; i++) {
            const angle1 = (i / steps) * Math.PI * 2;
            const angle2 = ((i + 1) / steps) * Math.PI * 2;
            page.drawLine({ start: { x: cx + rx * Math.cos(angle1), y: cy + ry * Math.sin(angle1) }, end: { x: cx + rx * Math.cos(angle2), y: cy + ry * Math.sin(angle2) }, thickness: ann.strokeWidth, color: fillColor });
          }
          break;
        }

        case 'arrow': {
          if (ann.endX !== undefined && ann.endY !== undefined) {
            const ex = ann.endX * pageW;
            const ey = pageH - ann.endY * pageH;
            page.drawLine({ start: { x: px, y: pdfY }, end: { x: ex, y: ey }, thickness: ann.strokeWidth, color: fillColor });
            const angle = Math.atan2(ey - pdfY, ex - px);
            const headLen = 12;
            const a1 = angle + Math.PI * 0.8;
            const a2 = angle - Math.PI * 0.8;
            page.drawLine({ start: { x: ex, y: ey }, end: { x: ex + headLen * Math.cos(a1), y: ey + headLen * Math.sin(a1) }, thickness: ann.strokeWidth, color: fillColor });
            page.drawLine({ start: { x: ex, y: ey }, end: { x: ex + headLen * Math.cos(a2), y: ey + headLen * Math.sin(a2) }, thickness: ann.strokeWidth, color: fillColor });
          }
          break;
        }

        case 'freehand': {
          if (ann.points && ann.points.length > 1) {
            for (let i = 0; i < ann.points.length - 1; i++) {
              const p1 = ann.points[i];
              const p2 = ann.points[i + 1];
              page.drawLine({ start: { x: p1.x * pageW, y: pageH - p1.y * pageH }, end: { x: p2.x * pageW, y: pageH - p2.y * pageH }, thickness: ann.strokeWidth, color: fillColor });
            }
          }
          break;
        }

        case 'sticky-note': {
          page.drawRectangle({ x: px, y: pdfY, width: 20, height: 20, color: rgb(0.99, 0.87, 0.42) });
          if (ann.text) {
            page.drawText(ann.text.substring(0, 100), { x: px + 24, y: pdfY + 5, size: 10, font: helvetica, color: rgb(0.1, 0.1, 0.1), maxWidth: pw > 24 ? pw - 24 : 200 });
          }
          break;
        }

        case 'text-comment': {
          if (ann.text) {
            const fontSize = Math.min(14, Math.max(8, ph * 0.5));
            page.drawText(ann.text, { x: px, y: pdfY + ph * 0.2, size: fontSize, font: helvetica, color: fillColor, maxWidth: pw });
          }
          break;
        }
      }
    }

    onProgress?.(pageIndex + 1, pages.length);
  }

  return savePdf(doc);
}
