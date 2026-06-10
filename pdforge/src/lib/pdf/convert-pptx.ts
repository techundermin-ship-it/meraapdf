import PptxGenJS from 'pptxgenjs';

export async function pdfToPptx(
  file: File,
  options?: {
    slideWidth?: number;
    slideHeight?: number;
    onProgress?: (current: number, total: number) => void;
  }
): Promise<Blob> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_WIDE';
  pptx.author = 'PDForge';
  pptx.title = file.name.replace(/\.pdf$/i, '');

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const imageData = canvas.toDataURL('image/png');

    const slide = pptx.addSlide();

    slide.addImage({
      data: imageData,
      x: 0,
      y: 0,
      w: options?.slideWidth ?? 10,
      h: options?.slideHeight ?? 5.625,
      sizing: { type: 'contain', w: 100, h: 100 },
    });

    const textContent = await page.getTextContent();
    const items = textContent.items.filter(
      (item: any): item is any => 'str' in item && item.str.trim().length > 0
    );

    for (const item of items) {
      const tx = item.transform;
      const fontSize = Math.sqrt(tx[2] * tx[2] + tx[3] * tx[3]);
      const xInches = tx[4] / 72;
      const yInches = (viewport.height - tx[5]) / 72;

      slide.addText(item.str, {
        x: xInches,
        y: yInches,
        w: (item.width || 100) / 72,
        h: (fontSize + 2) / 72,
        fontSize: Math.round(fontSize / 2),
        color: 'FFFFFF',
        transparency: 100,
      });
    }

    options?.onProgress?.(pageNum, totalPages);
  }

  return pptx.write({ outputType: 'blob' }) as Promise<Blob>;
}
