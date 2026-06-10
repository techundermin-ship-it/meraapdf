import type { ExtractedImage } from '@/lib/pdf/extract-images';

export async function extractTextFromPdf(file: File): Promise<string> {
  const pdfjsLib = await import('pdfjs-dist');
  pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';
  const buffer = await file.arrayBuffer();
  const doc = await pdfjsLib.getDocument({ data: buffer }).promise;
  let full = '';
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const pageText = content.items.map((it: any) => it.str).join(' ');
    full += `\n\n--- Page ${i} ---\n${pageText}`;
  }
  return full.trim();
}

export function chunkText(text: string, maxChars = 3000): string[] {
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + maxChars, text.length);
    chunks.push(text.slice(start, end));
    start = end;
  }
  return chunks;
}

export async function summarizeTextUsingApi(text: string, opts?: { model?: string; apiKey?: string }) {
  const model = opts?.model || process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4o-mini';
  const apiKey = opts?.apiKey || process.env.OPENAI_API_KEY;
  if (!apiKey) throw new Error('OPENAI_API_KEY not configured');

  const prompt = `Summarize the following document into a concise, readable summary with bullet points:\n\n${text}`;

  const res = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 800 }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || 'AI summarization failed');
  }
  const json = await res.json();
  return json.choices?.[0]?.message?.content || '';
}
