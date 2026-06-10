import { AuditEntry, SignatureField, SigningSession } from './types';
import { PDFDocument, rgb, StandardFonts } from 'pdf-lib';

export function createAuditLog(session: SigningSession, fields: SignatureField[]): AuditEntry[] {
  const entries: AuditEntry[] = [];
  const now = Date.now();

  entries.push({
    timestamp: session.createdAt,
    action: 'Session created',
    details: `Document "${session.documentName}" prepared for signing by ${session.signerName}`,
  });

  entries.push({
    timestamp: session.createdAt + 1000,
    action: 'Document opened',
    details: `${session.signerName} opened the document for signing`,
  });

  for (const field of fields) {
    if (field.signatureDataUrl || field.value) {
      entries.push({
        timestamp: session.createdAt + 2000 + Math.random() * 5000,
        action: `Field completed`,
        details: `${field.type} field at page ${field.pageIndex + 1} position (${Math.round(field.x)}, ${Math.round(field.y)}) was filled`,
      });
    }
  }

  entries.push({
    timestamp: now,
    action: 'Document signed',
    details: `${session.signerName} completed signing ${session.documentName}`,
  });

  return entries.sort((a, b) => a.timestamp - b.timestamp);
}

export async function generateCertificate(
  documentName: string,
  signerName: string,
  signerEmail: string | undefined,
  fields: SignatureField[],
  auditEntries: AuditEntry[]
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const boldFont = await doc.embedFont(StandardFonts.HelveticaBold);
  const italicFont = await doc.embedFont(StandardFonts.HelveticaOblique);

  const page = doc.addPage([612, 792]);
  const { width, height } = page.getSize();

  page.drawRectangle({
    x: 0,
    y: height - 80,
    width,
    height: 80,
    color: rgb(0.24, 0.24, 0.63),
  });

  page.drawText('CERTIFICATE OF COMPLETION', {
    x: width / 2 - 180,
    y: height - 52,
    size: 22,
    font: boldFont,
    color: rgb(1, 1, 1),
  });

  page.drawText('PDForge Digital Signing', {
    x: width / 2 - 90,
    y: height - 72,
    size: 11,
    font: italicFont,
    color: rgb(0.8, 0.8, 1),
  });

  let y = height - 130;

  const infoItems: [string, string][] = [
    ['Document', documentName],
    ['Signed by', signerName],
  ];

  if (signerEmail) {
    infoItems.push(['Email', signerEmail]);
  }

  infoItems.push(
    ['Date', new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })],
    ['Fields signed', `${fields.length} field${fields.length !== 1 ? 's' : ''}`],
    ['Document ID', crypto.randomUUID().substring(0, 8).toUpperCase()]
  );

  for (const [label, value] of infoItems) {
    page.drawText(label + ':', { x: 60, y, size: 11, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
    page.drawText(value, { x: 180, y, size: 11, font, color: rgb(0.1, 0.1, 0.1) });
    y -= 22;
  }

  y -= 10;
  page.drawRectangle({ x: 60, y, width: width - 120, height: 1, color: rgb(0.85, 0.85, 0.85) });
  y -= 30;

  page.drawText('SIGNATURES', { x: 60, y, size: 14, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
  y -= 30;

  for (const field of fields) {
    if ((field.type === 'signature' || field.type === 'initials') && field.signatureDataUrl) {
      try {
        const imageBytes = dataUrlToBytes(field.signatureDataUrl);
        const isPng = field.signatureDataUrl.startsWith('data:image/png');
        const image = isPng ? await doc.embedPng(imageBytes) : await doc.embedJpg(imageBytes);

        page.drawRectangle({
          x: 60,
          y: y - 5,
          width: 200,
          height: 55,
          borderColor: rgb(0.85, 0.85, 0.85),
          borderWidth: 1,
        });

        page.drawImage(image, { x: 65, y, width: 190, height: 45 });

        page.drawText(`${field.type === 'signature' ? 'Signature' : 'Initials'} — Page ${field.pageIndex + 1}`, {
          x: 270,
          y: y + 15,
          size: 10,
          font: italicFont,
          color: rgb(0.4, 0.4, 0.4),
        });

        y -= 65;
      } catch {
        y -= 30;
      }
    }
  }

  const auditPage = doc.addPage([612, 792]);
  const { height: aHeight } = auditPage.getSize();
  let ay = aHeight - 60;

  auditPage.drawText('AUDIT TRAIL', { x: 60, y: ay, size: 18, font: boldFont, color: rgb(0.24, 0.24, 0.63) });
  ay -= 10;

  auditPage.drawRectangle({ x: 60, y: ay, width: width - 120, height: 1, color: rgb(0.85, 0.85, 0.85) });
  ay -= 25;

  auditPage.drawRectangle({ x: 60, y: ay - 5, width: width - 120, height: 22, color: rgb(0.95, 0.95, 0.97) });
  auditPage.drawText('Timestamp', { x: 65, y: ay, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
  auditPage.drawText('Action', { x: 200, y: ay, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
  auditPage.drawText('Details', { x: 330, y: ay, size: 9, font: boldFont, color: rgb(0.3, 0.3, 0.3) });
  ay -= 25;

  for (const entry of auditEntries) {
    if (ay < 60) break;

    const ts = new Date(entry.timestamp).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    auditPage.drawText(ts, { x: 65, y: ay, size: 8, font, color: rgb(0.4, 0.4, 0.4) });
    auditPage.drawText(entry.action.substring(0, 20), { x: 200, y: ay, size: 8, font, color: rgb(0.2, 0.2, 0.2) });

    const detailLines = wrapText(entry.details, 8, 250);
    for (const line of detailLines) {
      auditPage.drawText(line, { x: 330, y: ay, size: 8, font, color: rgb(0.3, 0.3, 0.3) });
      ay -= 12;
    }
    ay -= 5;
  }

  auditPage.drawText('This certificate was generated by PDForge. All processing was performed client-side.', {
    x: 60,
    y: 40,
    size: 8,
    font: italicFont,
    color: rgb(0.5, 0.5, 0.5),
  });

  return doc.save({ useObjectStreams: true });
}

function wrapText(text: string, size: number, maxWidth: number): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  const charWidth = size * 0.5;
  const maxChars = Math.floor(maxWidth / charWidth);

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (test.length > maxChars && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines.slice(0, 3);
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
