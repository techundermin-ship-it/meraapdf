import mammoth from 'mammoth';
import * as XLSX from 'xlsx';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export async function docxToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  onProgress?.(10);

  const arrayBuffer = await file.arrayBuffer();
  const result = await mammoth.convertToHtml({ arrayBuffer });
  const html = result.value;
  onProgress?.(40);

  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const elements = doc.body.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, td, th, pre, blockquote');

  onProgress?.(60);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let page = pdfDoc.addPage();
  const { width, height } = page.getSize();
  let y = height - 50;
  const marginX = 50;
  const maxWidth = width - marginX * 2;

  const wrapText = (text: string, size: number, maxW: number): string[] => {
    const words = text.split(' ');
    const lines: string[] = [];
    let currentLine = '';

    for (const word of words) {
      const testLine = currentLine ? `${currentLine} ${word}` : word;
      const testWidth = font.widthOfTextAtSize(testLine, size);
      if (testWidth > maxW && currentLine) {
        lines.push(currentLine);
        currentLine = word;
      } else {
        currentLine = testLine;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  };

  onProgress?.(70);

  for (const element of elements) {
    const tag = element.tagName.toLowerCase();
    const text = element.textContent?.trim() || '';
    if (!text) continue;

    let fontSize = 12;
    let isBold = false;
    let spacing = 4;

    if (tag.startsWith('h1')) {
      fontSize = 24;
      isBold = true;
      spacing = 16;
    } else if (tag.startsWith('h2')) {
      fontSize = 20;
      isBold = true;
      spacing = 14;
    } else if (tag.startsWith('h3')) {
      fontSize = 16;
      isBold = true;
      spacing = 12;
    } else if (tag.startsWith('h')) {
      fontSize = 14;
      isBold = true;
      spacing = 10;
    } else if (tag === 'li') {
      fontSize = 12;
      spacing = 4;
    } else if (tag === 'pre') {
      fontSize = 10;
      spacing = 2;
    } else if (tag === 'blockquote') {
      fontSize = 11;
      spacing = 8;
    }

    const wrappedLines = wrapText(tag === 'li' ? `• ${text}` : text, fontSize, maxWidth);

    for (const line of wrappedLines) {
      if (y < 50) {
        page = pdfDoc.addPage();
        y = height - 50;
      }

      page.drawText(line, {
        x: tag === 'blockquote' ? marginX + 20 : marginX,
        y,
        size: fontSize,
        font: isBold ? boldFont : font,
        color: rgb(0.1, 0.1, 0.1),
      });

      y -= fontSize + 4;
    }

    y -= spacing;
  }

  onProgress?.(90);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  onProgress?.(100);
  return bytes;
}

export async function xlsxToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  onProgress?.(10);

  const arrayBuffer = await file.arrayBuffer();
  const workbook = XLSX.read(arrayBuffer, { type: 'array' });
  onProgress?.(30);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  for (let s = 0; s < workbook.SheetNames.length; s++) {
    const sheetName = workbook.SheetNames[s];
    const sheet = workbook.Sheets[sheetName];
    const data: string[][] = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '' }) as any;

    if (data.length === 0) continue;

    const page = pdfDoc.addPage();
    const { width, height } = page.getSize();
    const marginX = 30;
    const marginTop = height - 40;
    const cellPadding = 4;

    const numCols = Math.max(...data.map((r) => r.length));
    const colWidths: number[] = [];
    for (let c = 0; c < numCols; c++) {
      let maxLen = 0;
      for (const row of data) {
        const cellText = (row[c] || '').toString();
        maxLen = Math.max(maxLen, font.widthOfTextAtSize(cellText, 9));
      }
      colWidths.push(Math.min(maxLen + cellPadding * 2, (width - marginX * 2) / numCols));
    }

    let y = marginTop;
    let x = marginX;
    const headerRow = data[0] || [];

    for (let c = 0; c < numCols; c++) {
      const cellText = (headerRow[c] || '').toString().substring(0, 50);
      page.drawRectangle({
        x,
        y: y - 14,
        width: colWidths[c],
        height: 18,
        color: rgb(0.9, 0.9, 0.95),
        borderColor: rgb(0.7, 0.7, 0.8),
        borderWidth: 0.5,
      });
      page.drawText(cellText, {
        x: x + cellPadding,
        y: y - 8,
        size: 9,
        font: boldFont,
        color: rgb(0.1, 0.1, 0.2),
      });
      x += colWidths[c];
    }

    for (let r = 1; r < data.length; r++) {
      y -= 18;
      if (y < 40) break;

      x = marginX;
      const row = data[r] || [];

      for (let c = 0; c < numCols; c++) {
        const cellText = (row[c] || '').toString().substring(0, 50);
        page.drawRectangle({
          x,
          y: y - 14,
          width: colWidths[c],
          height: 18,
          borderColor: rgb(0.85, 0.85, 0.9),
          borderWidth: 0.3,
        });
        page.drawText(cellText, {
          x: x + cellPadding,
          y: y - 8,
          size: 9,
          font,
          color: rgb(0.2, 0.2, 0.2),
        });
        x += colWidths[c];
      }
    }

    page.drawText(`Sheet: ${sheetName}`, {
      x: marginX,
      y: height - 25,
      size: 10,
      font: boldFont,
      color: rgb(0.3, 0.3, 0.5),
    });

    onProgress?.(Math.round(30 + ((s + 1) / workbook.SheetNames.length) * 60));
  }

  onProgress?.(95);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  onProgress?.(100);
  return bytes;
}

export async function pptxToPdf(
  file: File,
  onProgress?: (progress: number) => void
): Promise<Uint8Array> {
  onProgress?.(10);

  const arrayBuffer = await file.arrayBuffer();
  const uint8 = new Uint8Array(arrayBuffer);

  const text = new TextDecoder().decode(uint8);
  const slideTexts: string[] = [];

  const slideRegex = /<a:t>([^<]+)<\/a:t>/g;
  let match;
  while ((match = slideRegex.exec(text)) !== null) {
    if (match[1].trim()) {
      slideTexts.push(match[1].trim());
    }
  }

  onProgress?.(50);

  const pdfDoc = await PDFDocument.create();
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  const textsPerSlide = Math.max(5, Math.ceil(slideTexts.length / Math.max(1, Math.ceil(slideTexts.length / 10))));
  const slides: string[][] = [];
  for (let i = 0; i < slideTexts.length; i += textsPerSlide) {
    slides.push(slideTexts.slice(i, i + textsPerSlide));
  }

  if (slides.length === 0) {
    slides.push(['No text content found in presentation.']);
  }

  for (let idx = 0; idx < slides.length; idx++) {
    const slideTextsBatch = slides[idx];
    const page = pdfDoc.addPage([960, 540]);
    const { width, height } = page.getSize();
    let y = height - 60;

    for (const textItem of slideTextsBatch) {
      if (y < 40) break;
      const isTitle = slideTextsBatch.indexOf(textItem) === 0;
      page.drawText(textItem, {
        x: 60,
        y,
        size: isTitle ? 28 : 16,
        font: isTitle ? boldFont : font,
        color: rgb(0.15, 0.15, 0.2),
      });
      y -= isTitle ? 50 : 28;
    }

    onProgress?.(Math.round(50 + ((idx + 1) / slides.length) * 40));
  }

  onProgress?.(95);
  const bytes = await pdfDoc.save({ useObjectStreams: true });
  onProgress?.(100);
  return bytes;
}
