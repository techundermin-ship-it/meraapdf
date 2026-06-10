'use client';
import { useAppStore } from '@/lib/store';
import { PdfReader } from '@/components/pdf/PdfReader';
import { ToolPage } from '@/components/tools/ToolPage';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'view',
  name: 'View PDF',
  description: 'Read, search, and navigate PDF documents in the browser.',
  icon: 'BookOpen',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#475569',
  gradient: 'from-slate-500 to-slate-700',
  category: 'edit',
};

export default function ViewPage() {
  const { files } = useAppStore();

  if (files.length === 0) {
    return <ToolPage config={config} onProcess={async () => []} />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-4">
      <PdfReader file={files[0].file} />
    </div>
  );
}
