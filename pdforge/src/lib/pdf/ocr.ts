import Tesseract from 'tesseract.js';

export type OCRLanguage =
  | 'eng'
  | 'spa'
  | 'fra'
  | 'deu'
  | 'ita'
  | 'por'
  | 'rus'
  | 'jpn'
  | 'kor'
  | 'chi_sim'
  | 'chi_tra'
  | 'ara';

interface OCRResult {
  text: string;
  confidence: number;
  blocks: OCRBlock[];
}

interface OCRBlock {
  text: string;
  bbox: { x0: number; y0: number; x1: number; y1: number };
  confidence: number;
}

interface PageOCRResult {
  pageNumber: number;
  text: string;
  confidence: number;
  blocks: OCRBlock[];
}

export async function ocrImage(
  imageData: string | Blob,
  language: OCRLanguage = 'eng',
  onProgress?: (progress: number) => void
): Promise<OCRResult> {
  const result = await Tesseract.recognize(imageData, language, {
    logger: (m) => {
      if (m.status === 'recognizing text' && onProgress) {
        onProgress(Math.round((m.progress || 0) * 100));
      }
    },
  });

  const blocks: OCRBlock[] =
    result.data.blocks?.map((block: any) => ({
      text: block.text,
      bbox: block.bbox,
      confidence: block.confidence,
    })) || [];

  return {
    text: result.data.text,
    confidence: result.data.confidence,
    blocks,
  };
}

export async function ocrPdf(
  file: File,
  language: OCRLanguage = 'eng',
  onProgress?: (page: number, totalPages: number, pageProgress: number) => void
): Promise<{ text: string; pages: PageOCRResult[]; searchablePdf?: Uint8Array }> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;
  const pages: PageOCRResult[] = [];
  let fullText = '';

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2 });

    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const imageBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/png');
    });

    const ocrResult = await Tesseract.recognize(imageBlob, language, {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(pageNum, totalPages, Math.round((m.progress || 0) * 100));
        }
      },
    });

    const blocks: OCRBlock[] =
      ocrResult.data.blocks?.map((block: any) => ({
        text: block.text,
        bbox: block.bbox,
        confidence: block.confidence,
      })) || [];

    const pageResult: PageOCRResult = {
      pageNumber: pageNum,
      text: ocrResult.data.text,
      confidence: ocrResult.data.confidence,
      blocks,
    };

    pages.push(pageResult);
    fullText += `\n--- Page ${pageNum} ---\n${ocrResult.data.text}`;
  }

  return { text: fullText.trim(), pages };
}

export async function ocrPdfToSearchable(
  file: File,
  language: OCRLanguage = 'eng',
  onProgress?: (page: number, totalPages: number, pageProgress: number) => void
): Promise<Uint8Array> {
  const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
  const Tesseract = await import('tesseract.js');

  const buffer = await file.arrayBuffer();
  const srcPdf = await PDFDocument.load(buffer, { ignoreEncryption: true });
  const renderPdf = await import('pdfjs-dist');
  renderPdf.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  const pdf = await renderPdf.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;
  const newPdf = await PDFDocument.create();

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const [copiedPage] = await newPdf.copyPages(srcPdf, [pageNum - 1]);
    newPdf.addPage(copiedPage);

    const page = await pdf.getPage(pageNum);
    const viewport = page.getViewport({ scale: 2 });
    const canvas = document.createElement('canvas');
    canvas.width = viewport.width;
    canvas.height = viewport.height;
    const ctx = canvas.getContext('2d')!;
    await page.render({ canvasContext: ctx, viewport }).promise;

    const imageBlob = await new Promise<Blob>((resolve) => {
      canvas.toBlob((blob) => resolve(blob!), 'image/png');
    });

    const ocrResult = await Tesseract.recognize(imageBlob, language, {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(pageNum, totalPages, Math.round((m.progress || 0) * 100));
        }
      },
    });

    const addedPage = newPdf.getPages()[pageNum - 1];
    const { width: pdfWidth, height: pdfHeight } = addedPage.getSize();
    const scaleX = pdfWidth / viewport.width;
    const scaleY = pdfHeight / viewport.height;

    try {
      const font = await newPdf.embedFont(StandardFonts.Helvetica);

      for (const block of ocrResult.data.blocks || []) {
        for (const line of block.lines || []) {
          for (const word of line.words || []) {
            if (!word.text.trim()) continue;

            const x = word.bbox.x0 * scaleX;
            const y = pdfHeight - word.bbox.y1 * scaleY;
            const fontSize = Math.max(6, Math.min((word.bbox.y1 - word.bbox.y0) * scaleY * 0.8, 72));

            addedPage.drawText(word.text, {
              x,
              y,
              size: fontSize,
              font,
              color: rgb(1, 1, 1),
              opacity: 0,
            });
          }
        }
      }
    } catch {
      // Skip invisible text layer if font embedding fails.
    }

    onProgress?.(pageNum, totalPages, 100);
  }

  return newPdf.save({ useObjectStreams: true });
}

export async function ocrImagesToText(
  files: File[],
  language: OCRLanguage = 'eng',
  onProgress?: (file: number, total: number, fileProgress: number) => void
): Promise<{ fileName: string; text: string; confidence: number }[]> {
  const results: { fileName: string; text: string; confidence: number }[] = [];

  for (let i = 0; i < files.length; i++) {
    const result = await Tesseract.recognize(files[i], language, {
      logger: (m) => {
        if (m.status === 'recognizing text' && onProgress) {
          onProgress(i + 1, files.length, Math.round((m.progress || 0) * 100));
        }
      },
    });

    results.push({
      fileName: files[i].name,
      text: result.data.text,
      confidence: result.data.confidence,
    });
  }

  return results;
}

export const ocrLanguages: { code: OCRLanguage; name: string }[] = [
  { code: 'eng', name: 'English' },
  { code: 'spa', name: 'Spanish' },
  { code: 'fra', name: 'French' },
  { code: 'deu', name: 'German' },
  { code: 'ita', name: 'Italian' },
  { code: 'por', name: 'Portuguese' },
  { code: 'rus', name: 'Russian' },
  { code: 'jpn', name: 'Japanese' },
  { code: 'kor', name: 'Korean' },
  { code: 'chi_sim', name: 'Chinese (Simplified)' },
  { code: 'chi_tra', name: 'Chinese (Traditional)' },
  { code: 'ara', name: 'Arabic' },
];
