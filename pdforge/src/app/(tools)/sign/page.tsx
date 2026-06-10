'use client';
import { useCallback, useState, useEffect } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { loadPdf } from '@/lib/pdf/engine';
import { burnSignatureFields } from '@/lib/signatures/burn-signature';
import { FieldPlacer } from '@/components/signature/FieldPlacer';
import { SignatureField } from '@/lib/signatures/types';
import { createAuditLog, generateCertificate } from '@/lib/signatures/audit-trail';
import { saveSession } from '@/lib/signatures/storage';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'sign',
  name: 'Sign PDF',
  description: 'Add signatures, form fields, dates, and checkboxes to your PDF.',
  icon: 'PenLine',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#0ea5e9',
  gradient: 'bg-gradient-to-br from-sky-500 to-blue-600',
  category: 'security',
};

type PageInfo = {
  pageIndex: number;
  width: number;
  height: number;
  thumbnail: string;
};

export default function SignPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [pages, setPages] = useState<PageInfo[]>([]);
  const [fields, setFields] = useState<SignatureField[]>([]);
  const [loading, setLoading] = useState(true);
  const [generateCert, setGenerateCert] = useState(true);
  const [signerName, setSignerName] = useState('');
  const [signerEmail, setSignerEmail] = useState('');

  useEffect(() => {
    async function loadPages() {
      if (!files[0]) return;
      setLoading(true);
      try {
        const doc = await loadPdf(files[0].file);
        const count = doc.getPageCount();
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
        const buffer = await files[0].file.arrayBuffer();
        const renderDoc = await pdfjsLib.getDocument({ data: buffer }).promise;

        const pageInfos: PageInfo[] = [];
        for (let i = 1; i <= count; i++) {
          const page = await renderDoc.getPage(i);
          const viewport = page.getViewport({ scale: 1 });
          const thumbViewport = page.getViewport({ scale: 200 / viewport.width });
          const canvas = document.createElement('canvas');
          canvas.width = thumbViewport.width;
          canvas.height = thumbViewport.height;
          const ctx = canvas.getContext('2d')!;
          await page.render({ canvasContext: ctx, viewport: thumbViewport }).promise;
          pageInfos.push({
            pageIndex: i - 1,
            width: viewport.width,
            height: viewport.height,
            thumbnail: canvas.toDataURL('image/png'),
          });
        }
        setPages(pageInfos);
      } catch (err) {
        console.error('Failed to load pages:', err);
      } finally {
        setLoading(false);
      }
    }
    loadPages();
  }, [files]);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    if (fields.length === 0) throw new Error('Add at least one field to the document');
    if (!signerName.trim()) throw new Error('Enter your name');

    const emptyRequired = fields.filter((f) => f.required && !f.value && !f.signatureDataUrl);
    if (emptyRequired.length > 0) {
      throw new Error(`${emptyRequired.length} required field(s) are not filled`);
    }

    const signedPdf = await burnSignatureFields(file, fields, (current, total) => {
      setGlobalProgress(Math.round((current / total) * 70));
    });

    const results: { name: string; data: Uint8Array; mimeType: string }[] = [
      {
        name: files[0].name.replace(/\.pdf$/i, '_signed.pdf'),
        data: signedPdf,
        mimeType: 'application/pdf',
      },
    ];

    setGlobalProgress(80);

    if (generateCert) {
      const session = {
        id: crypto.randomUUID(),
        documentName: files[0].name,
        fields,
        signerName,
        signerEmail,
        status: 'completed' as const,
        createdAt: Date.now() - 60000,
        completedAt: Date.now(),
      };

      await saveSession(session);

      const auditLog = createAuditLog(session, fields);
      const certPdf = await generateCertificate(files[0].name, signerName, signerEmail, fields, auditLog);

      results.push({
        name: files[0].name.replace(/\.pdf$/i, '_certificate.pdf'),
        data: certPdf,
        mimeType: 'application/pdf',
      });
    }

    setGlobalProgress(100);
    return results;
  }, [files, fields, signerName, signerEmail, generateCert, setGlobalProgress]);

  const optionsPanel = loading ? (
    <div className="flex items-center justify-center py-12">
      <div className="w-8 h-8 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
      <span className="ml-3 text-sm text-[var(--text-secondary)]">Loading document...</span>
    </div>
  ) : (
    <div className="space-y-6">
      <div className="space-y-3 p-4 rounded-xl bg-[var(--bg-primary)]/50 border border-[var(--border)]/50">
        <h3 className="text-sm font-medium">Signer Information</h3>
        <input
          type="text"
          value={signerName}
          onChange={(e) => setSignerName(e.target.value)}
          placeholder="Your full name *"
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
        />
        <input
          type="email"
          value={signerEmail}
          onChange={(e) => setSignerEmail(e.target.value)}
          placeholder="Email (optional)"
          className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)]"
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={generateCert}
            onChange={(e) => setGenerateCert(e.target.checked)}
            className="accent-[var(--accent)]"
          />
          Generate certificate of completion with audit trail
        </label>
      </div>
      <FieldPlacer pages={pages} fields={fields} onFieldsChange={setFields} />
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
