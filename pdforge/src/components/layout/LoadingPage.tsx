export function LoadingPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 px-4 text-center text-slate-300">
      <div className="flex h-24 w-24 items-center justify-center rounded-full border border-slate-700 bg-slate-950/80 shadow-xl shadow-slate-950/40">
        <div className="h-12 w-12 animate-spin rounded-full border-4 border-slate-700 border-t-slate-300" />
      </div>
      <div className="space-y-3">
        <p className="text-lg font-semibold text-slate-100">Preparing your PDF tools...</p>
        <p className="max-w-md text-sm leading-6 text-slate-400">
          Smart browser-side rendering and zero-upload processing for fast, private PDF editing.
        </p>
      </div>
    </div>
  );
}
