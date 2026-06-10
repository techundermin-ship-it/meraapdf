'use client';

import { useCallback, useState } from 'react';
import { ToolPage } from '@/components/tools/ToolPage';
import { useAppStore } from '@/lib/store';
import { burnAnnotations } from '@/lib/pdf/burn-annotations';
import { PdfViewer } from '@/components/pdf/PdfViewer';
import { AnnotationToolbar, type AnnotationTool } from '@/components/pdf/AnnotationToolbar';
import { Annotation } from '@/lib/pdf/annotations';
import { ToolConfig } from '@/lib/types';

const config: ToolConfig = {
  id: 'edit',
  name: 'Edit PDF',
  description: 'Add text, highlights, stamps, and freehand drawings to your PDF.',
  icon: 'Edit3',
  accept: ['application/pdf'],
  maxFiles: 1,
  color: '#3b82f6',
  gradient: 'bg-gradient-to-br from-blue-500 to-indigo-600',
  category: 'edit',
};

export default function EditPage() {
  const { files, setGlobalProgress } = useAppStore();
  const [annotations, setAnnotations] = useState<Annotation[]>([]);
  const [activeTool, setActiveTool] = useState<AnnotationTool>('select');
  const [activeColor, setActiveColor] = useState('#000000');
  const [activeFontSize, setActiveFontSize] = useState(14);
  const [stampText, setStampText] = useState('APPROVED');

  const handleAddAnnotation = useCallback(
    (annotation: Annotation) => {
      if (annotation.type === 'stamp') {
        annotation.stampText = stampText;
      }
      setAnnotations((prev) => [...prev, annotation]);
    },
    [stampText]
  );

  const handleUpdateAnnotation = useCallback((id: string, updates: Partial<Annotation>) => {
    setAnnotations((prev) => prev.map((a) => (a.id === id ? { ...a, ...updates } : a)));
  }, []);

  const handleDeleteAnnotation = useCallback((id: string) => {
    setAnnotations((prev) => prev.filter((a) => a.id !== id));
  }, []);

  const handleUndo = useCallback(() => {
    setAnnotations((prev) => prev.slice(0, -1));
  }, []);

  const handleClear = useCallback(() => {
    setAnnotations([]);
  }, []);

  const onProcess = useCallback(async () => {
    const file = files[0]?.file;
    if (!file) throw new Error('No file selected');
    if (annotations.length === 0) throw new Error('Add at least one annotation');

    const result = await burnAnnotations(file, annotations, (current, total) => {
      setGlobalProgress(Math.round((current / total) * 100));
    });

    setGlobalProgress(100);
    return [
      {
        name: files[0].name.replace(/\.pdf$/i, '_edited.pdf'),
        data: result,
        mimeType: 'application/pdf',
      },
    ];
  }, [files, annotations, setGlobalProgress]);

  const optionsPanel = (
    <div className="flex gap-6">
      <div className="w-64 shrink-0">
        <AnnotationToolbar
          activeTool={activeTool}
          onToolChange={setActiveTool}
          activeColor={activeColor}
          onColorChange={setActiveColor}
          activeFontSize={activeFontSize}
          onFontSizeChange={setActiveFontSize}
          stampText={stampText}
          onStampTextChange={setStampText}
          onUndo={handleUndo}
          onClear={handleClear}
          annotationCount={annotations.length}
        />
      </div>
      <div className="flex-1 overflow-x-auto">
        {files[0] && (
          <PdfViewer
            file={files[0].file}
            annotations={annotations}
            activeTool={activeTool}
            activeColor={activeColor}
            activeFontSize={activeFontSize}
            onAddAnnotation={handleAddAnnotation}
            onUpdateAnnotation={handleUpdateAnnotation}
            onDeleteAnnotation={handleDeleteAnnotation}
          />
        )}
      </div>
    </div>
  );

  return <ToolPage config={config} onProcess={onProcess} optionsPanel={optionsPanel} />;
}
