import Link from 'next/link';
import { ArrowLeft, AlertTriangle } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[calc(100vh-120px)] max-w-3xl flex-col items-center justify-center px-6 py-16 text-center text-slate-100">
      <div className="mb-8 rounded-3xl border border-slate-800/80 bg-slate-950/80 p-10 shadow-glow backdrop-blur-xl">
        <AlertTriangle className="mx-auto h-16 w-16 text-amber-400" />
        <h1 className="mt-6 text-4xl font-semibold">Page not found</h1>
        <p className="mt-4 text-sm leading-7 text-[var(--text-secondary)]">
          The tool you are looking for does not exist yet. Return to the dashboard and pick another PDF workflow.
        </p>
        <Link
          href="/"
          className="mt-8 inline-flex items-center justify-center gap-2 rounded-full border border-slate-700 bg-slate-900/80 px-5 py-3 text-sm text-slate-100 transition hover:border-slate-500 hover:bg-slate-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Return home
        </Link>
      </div>
    </div>
  );
}
