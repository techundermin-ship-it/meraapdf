import { PDFDocument, PageSizes } from 'pdf-lib';

export type PageFit = 'fit' | 'original' | 'stretch';

export async function imagesToPdf(
  files: File[],
  options?: {
    fit?: PageFit;
    orientation?: 'auto' | 'portrait' | 'landscape';
    onProgress?: (current: number, total: number) => void;
  }
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const fit = options?.fit ?? 'fit';
  const orientation = options?.orientation ?? 'auto';

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const bytes = await file.arrayBuffer();

    let image;
    if (file.type === 'image/png') {
      image = await doc.embedPng(bytes);
    } else if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
      image = await doc.embedJpg(bytes);
    } else {
      continue;
    }

    const imgWidth = image.width;
    const imgHeight = image.height;

    let pageWidth: number;
    let pageHeight: number;
    let drawWidth: number;
    let drawHeight: number;
    let drawX = 0;
    let drawY = 0;

    switch (fit) {
      case 'original': {
        pageWidth = imgWidth;
        pageHeight = imgHeight;
        drawWidth = imgWidth;
        drawHeight = imgHeight;
        break;
      }

      case 'stretch': {
        const targetSize =
          orientation === 'landscape'
            ? [PageSizes.A4[1], PageSizes.A4[0]]
            : orientation === 'portrait'
            ? PageSizes.A4
            : imgWidth > imgHeight
            ? [PageSizes.A4[1], PageSizes.A4[0]]
            : PageSizes.A4;
        pageWidth = targetSize[0];
        pageHeight = targetSize[1];
        drawWidth = pageWidth;
        drawHeight = pageHeight;
        break;
      }

      case 'fit':
      default: {
        const isLandscape =
          orientation === 'landscape'
            ? true
            : orientation === 'portrait'
            ? false
            : imgWidth > imgHeight;

        const targetSize = isLandscape
          ? [PageSizes.A4[1], PageSizes.A4[0]]
          : PageSizes.A4;

        pageWidth = targetSize[0];
        pageHeight = targetSize[1];

        const scaleX = pageWidth / imgWidth;
        const scaleY = pageHeight / imgHeight;
        const scale = Math.min(scaleX, scaleY);

        drawWidth = imgWidth * scale;
        drawHeight = imgHeight * scale;
        drawX = (pageWidth - drawWidth) / 2;
        drawY = (pageHeight - drawHeight) / 2;
        break;
      }
    }

    const page = doc.addPage([pageWidth, pageHeight]);
    page.drawImage(image, {
      x: drawX,
      y: drawY,
      width: drawWidth,
      height: drawHeight,
    });

    options?.onProgress?.(i + 1, files.length);
  }

  return doc.save({ useObjectStreams: true });
}
