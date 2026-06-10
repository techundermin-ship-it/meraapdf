import { Document, Packer, Paragraph, TextRun, HeadingLevel, PageBreak } from 'docx';

interface TextBlock {
  text: string;
  x: number;
  y: number;
  width: number;
  height: number;
  fontSize: number;
  fontName: string;
  isBold: boolean;
}

interface PageContent {
  blocks: TextBlock[];
  width: number;
  height: number;
}

export async function pdfToDocx(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;
  const allPages: PageContent[] = [];

  for (let i = 1; i <= totalPages; i++) {
    const page = await pdf.getPage(i);
    const viewport = page.getViewport({ scale: 1 });
    const textContent = await page.getTextContent();

    const blocks: TextBlock[] = textContent.items
      .filter((item: any): item is any => 'str' in item && item.str.trim().length > 0)
      .map((item: any) => {
        const tx = item.transform;
        const fontSize = Math.sqrt(tx[2] * tx[2] + tx[3] * tx[3]);
        return {
          text: item.str,
          x: tx[4],
          y: viewport.height - tx[5],
          width: item.width || 0,
          height: item.height || fontSize,
          fontSize: Math.round(fontSize * 10) / 10,
          fontName: item.fontName || 'Helvetica',
          isBold: /bold/gi.test(item.fontName || ''),
        };
      });

    allPages.push({
      blocks,
      width: viewport.width,
      height: viewport.height,
    });

    onProgress?.(i, totalPages);
  }

  const docxChildren: (Paragraph | PageBreak)[] = [];

  for (let p = 0; p < allPages.length; p++) {
    const page = allPages[p];
    if (p > 0) {
      docxChildren.push(new PageBreak());
    }

    const sorted = [...page.blocks].sort((a, b) => {
      const yDiff = a.y - b.y;
      if (Math.abs(yDiff) > 5) return yDiff;
      return a.x - b.x;
    });

    const lines: TextBlock[][] = [];
    let currentLine: TextBlock[] = [];
    let currentY = -Infinity;

    for (const block of sorted) {
      if (Math.abs(block.y - currentY) > block.fontSize * 0.5) {
        if (currentLine.length > 0) {
          lines.push(currentLine);
        }
        currentLine = [block];
        currentY = block.y;
      } else {
        currentLine.push(block);
      }
    }
    if (currentLine.length > 0) {
      lines.push(currentLine);
    }

    for (const line of lines) {
      const lineText = line.map((b) => b.text).join(' ');
      if (!lineText.trim()) continue;

      const avgFontSize = line.reduce((s, b) => s + b.fontSize, 0) / line.length;
      const isHeading = avgFontSize > 18;

      const paragraph = new Paragraph({
        children: line.map(
          (block) =>
            new TextRun({
              text: block.text + ' ',
              bold: block.isBold,
              size: Math.round(block.fontSize * 2),
              font: 'Calibri',
            })
        ),
        heading: isHeading ? HeadingLevel.HEADING_2 : undefined,
        spacing: { after: 120 },
      });

      docxChildren.push(paragraph);
    }
  }

  const doc = new Document({
    sections: [
      {
        properties: {},
        children:
          docxChildren.length > 0
            ? docxChildren
            : [
                new Paragraph({
                  children: [
                    new TextRun({ text: 'No text content found in PDF.', italics: true }),
                  ],
                }),
              ],
      },
    ],
  });

  return Packer.toBlob(doc);
}
