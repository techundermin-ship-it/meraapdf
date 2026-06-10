import * as XLSX from 'xlsx';

export async function pdfToXlsx(
  file: File,
  onProgress?: (current: number, total: number) => void
): Promise<Blob> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

  const buffer = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data: buffer }).promise;
  const totalPages = pdf.numPages;
  const workbook = XLSX.utils.book_new();

  for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
    const page = await pdf.getPage(pageNum);
    const textContent = await page.getTextContent();
    const viewport = page.getViewport({ scale: 1 });

    const items = textContent.items.filter(
      (item: any): item is any => 'str' in item && item.str.trim().length > 0
    );

    if (items.length === 0) {
      const ws = XLSX.utils.aoa_to_sheet([['No content on this page']]);
      XLSX.utils.book_append_sheet(workbook, ws, `Page ${pageNum}`);
      onProgress?.(pageNum, totalPages);
      continue;
    }

    const yPositions = items.map((item: any) => Math.round(viewport.height - item.transform[5]));
    const uniqueYs = [...new Set(yPositions)].sort((a, b) => a - b);

    const rowClusters: number[][] = [];
    let currentCluster: number[] = [uniqueYs[0]];

    for (let i = 1; i < uniqueYs.length; i++) {
      if (uniqueYs[i] - currentCluster[currentCluster.length - 1] < 8) {
        currentCluster.push(uniqueYs[i]);
      } else {
        rowClusters.push(currentCluster);
        currentCluster = [uniqueYs[i]];
      }
    }
    rowClusters.push(currentCluster);

    const tableData: string[][] = [];

    for (const cluster of rowClusters) {
      const avgY = cluster.reduce((a, b) => a + b, 0) / cluster.length;
      const rowItems = items
        .filter((item: any) => {
          const itemY = viewport.height - item.transform[5];
          return Math.abs(itemY - avgY) < 8;
        })
        .sort((a: any, b: any) => a.transform[4] - b.transform[4]);

      const row: string[] = [];
      let lastX = -Infinity;
      let cellText = '';

      for (const item of rowItems) {
        const x = item.transform[4];
        if (x - lastX > 30 && cellText) {
          row.push(cellText.trim());
          cellText = item.str;
        } else {
          cellText += (cellText ? ' ' : '') + item.str;
        }
        lastX = x + (item.width || 0);
      }
      if (cellText.trim()) {
        row.push(cellText.trim());
      }

      tableData.push(row);
    }

    const maxCols = Math.max(...tableData.map((r) => r.length));
    const normalized = tableData.map((row) => {
      while (row.length < maxCols) row.push('');
      return row;
    });

    const ws = XLSX.utils.aoa_to_sheet(normalized);

    const colWidths = normalized[0]?.map((_, colIdx) => {
      const maxLen = Math.max(
        ...normalized.map((row) => (row[colIdx] || '').toString().length),
        8
      );
      return { wch: Math.min(maxLen + 2, 50) };
    });
    if (colWidths) ws['!cols'] = colWidths;

    const sheetName = totalPages === 1 ? 'Data' : `Page ${pageNum}`;
    XLSX.utils.book_append_sheet(workbook, ws, sheetName);

    onProgress?.(pageNum, totalPages);
  }

  const xlsxBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
  return new Blob([xlsxBuffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });
}
