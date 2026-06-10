'use client';
import { useState, useCallback } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { ToolConfig } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { extractTextFromPdf } from '@/lib/ai/pdf-ai';

const config: ToolConfig = {
  id: 'ai',
  name: 'AI Assistant',
  description: 'Summarize, search, translate, and chat with your PDF using AI.',
  icon: 'MonitorPlay',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#7c3aed',
  gradient: 'from-violet-500 to-fuchsia-600',
  category: 'edit',
};

export default function AiPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [docText, setDocText] = useState<string | null>(null);
  const [result, setResult] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadText = useCallback(async () => {
    if (!files[0]) return;
    setLoading(true);
    const text = await extractTextFromPdf(files[0].file);
    setDocText(text);
    setLoading(false);
  }, [files]);

  const runAction = useCallback(async (action: string, payload: any = {}) => {
    if (!files[0]) return;
    setLoading(true);
    try {
      if (!docText) await loadText();
      const body = { action, text: docText, ...payload };
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const json = await res.json();
      setResult(json.result || json.error || 'No response');
    } catch (err: any) {
      setResult(err.message || 'Error');
    } finally {
      setLoading(false);
      setGlobalProgress(100);
    }
  }, [docText, files, loadText, setGlobalProgress]);

  const optionsPanel = (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button className="btn" onClick={() => runAction('summarize')}>Summarize</button>
        <button className="btn" onClick={() => runAction('search', { question: prompt('Enter search query') || '' })}>Smart Search</button>
        <button className="btn" onClick={() => runAction('translate', { lang: prompt('Translate to (e.g. Spanish)') || 'English' })}>Translate</button>
        <button className="btn" onClick={() => runAction('chat', { question: prompt('Ask a question about the document') || '' })}>Chat</button>
      </div>
      {loading && <div className="text-sm text-[var(--text-secondary)]">Processing…</div>}
      {result && <div className="rounded-lg p-4 bg-[var(--bg-primary)] border border-[var(--border)] max-h-[420px] overflow-y-auto whitespace-pre-wrap">{result}</div>}
    </div>
  );

  return <ToolPage config={config} onProcess={async () => { await loadText(); return [{ name: 'document.txt', data: new Blob([docText || ''], { type: 'text/plain' }) }]; }} optionsPanel={optionsPanel} />;
}
