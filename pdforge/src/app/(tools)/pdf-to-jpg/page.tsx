import Link from 'next/link';

export default function PdfToJpgPage() {
  return (
    <div className="mx-auto max-w-5xl py-16 px-6 text-slate-100">
      <section className="rounded-[32px] border border-slate-800/80 bg-slate-950/80 p-8 shadow-glow backdrop-blur-xl">
        <h1 className="text-4xl font-semibold text-slate-50">PDF to JPG</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-400">
          Export PDF pages as JPG images directly in the browser for design, sharing, or previews.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-4 py-3 text-sm text-slate-200 transition hover:border-slate-500 hover:bg-slate-800"
        >
          Back to dashboard
        </Link>
      </section>
    </div>
  );
}
