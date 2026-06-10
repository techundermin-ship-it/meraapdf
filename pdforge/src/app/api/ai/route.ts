import { NextResponse } from 'next/server';

type Body = {
  action: 'summarize' | 'search' | 'translate' | 'chat';
  text?: string;
  question?: string;
  lang?: string;
};

export async function POST(req: Request) {
  const body: Body = await req.json();
  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.OPENAI_MODEL || process.env.NEXT_PUBLIC_OPENAI_MODEL || 'gpt-4o-mini';

  if (!apiKey) return NextResponse.json({ error: 'OPENAI_API_KEY not configured' }, { status: 500 });

  try {
    if (body.action === 'summarize') {
      const prompt = `Summarize the following text concisely:\n\n${body.text}`;
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 800 }),
      });
      const json = await res.json();
      return NextResponse.json({ result: json.choices?.[0]?.message?.content || '' });
    }

    if (body.action === 'translate') {
      const prompt = `Translate the following text to ${body.lang || 'English'}:\n\n${body.text}`;
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 1200 }),
      });
      const json = await res.json();
      return NextResponse.json({ result: json.choices?.[0]?.message?.content || '' });
    }

    if (body.action === 'chat') {
      const prompt = `You are an assistant that answers questions about the following document:\n\n${body.text}\n\nQuestion: ${body.question}`;
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${apiKey}` },
        body: JSON.stringify({ model, messages: [{ role: 'user', content: prompt }], max_tokens: 800 }),
      });
      const json = await res.json();
      return NextResponse.json({ result: json.choices?.[0]?.message?.content || '' });
    }

    if (body.action === 'search') {
      // naive search: return snippets where query appears
      const q = (body.question || '').toLowerCase();
      const txt = (body.text || '').toLowerCase();
      const idx = txt.indexOf(q);
      if (idx === -1) return NextResponse.json({ result: '' });
      const start = Math.max(0, idx - 200);
      const end = Math.min(txt.length, idx + 200);
      const snippet = body.text?.slice(start, end) || '';
      return NextResponse.json({ result: snippet });
    }

    return NextResponse.json({ error: 'Unknown action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'AI error' }, { status: 500 });
  }
}
