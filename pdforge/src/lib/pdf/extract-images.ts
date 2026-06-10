export interface ExtractedImage {
  name: string;
  data: Blob;
  width: number;
  height: number;
  format: 'png' | 'jpeg';
}

export async function extractImagesFromPdf(file: File, onProgress?: (current: number, total: number) => void): Promise<ExtractedImage[]> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const images: ExtractedImage[] = [];
  const totalPages = pdf.numPages;

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const ops = await page.getOperatorList();

    for (let j = 0; j < ops.fnArray.length; j++) {
      if (ops.fnArray[j] === 85) {
        try {
          const imageName = ops.argsArray[j]?.[0];
          if (!imageName) continue;

          const imgData = await new Promise<any>((resolve, reject) => {
            page.objs.get(imageName, (data: any) => {
              if (data) resolve(data); else reject(new Error('No image data'));
            });
          });

          if (!imgData || !imgData.data) continue;

          const canvas = document.createElement('canvas');
          canvas.width = imgData.width;
          canvas.height = imgData.height;
          const ctx = canvas.getContext('2d')!;
          const imageData = new ImageData(new Uint8ClampedArray(imgData.data), imgData.width, imgData.height);
          ctx.putImageData(imageData, 0, 0);

          const blob = await new Promise<Blob>((resolve) => { canvas.toBlob((b) => resolve(b!), 'image/png'); });

          if (imgData.width < 50 || imgData.height < 50) continue;

          images.push({ name: `page${i}_image${images.length + 1}.png`, data: blob, width: imgData.width, height: imgData.height, format: 'png' });
        } catch {
          // Skip images that fail to extract
        }
      }
    }

    onProgress?.(i, totalPages);
  }

  return images;
}
