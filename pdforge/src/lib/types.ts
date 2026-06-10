export interface UploadedFile {
  id: string;
  file: File;
  name: string;
  size: number;
  type: string;
  previewUrl?: string;
  pageCount?: number;
  thumbnails?: string[];
  status: 'pending' | 'processing' | 'done' | 'error';
  progress: number;
  error?: string;
}

export type ToolId =
  | 'merge'
  | 'split'
  | 'compress'
  | 'rotate'
  | 'watermark'
  | 'number-pages'
  | 'protect'
  | 'unlock'
  | 'organize'
  | 'pdf-to-jpg'
  | 'jpg-to-pdf'
  | 'edit'
  | 'pdf-to-word'
  | 'word-to-pdf'
  | 'pdf-to-excel'
  | 'excel-to-pdf'
  | 'pdf-to-powerpoint'
  | 'powerpoint-to-pdf'
  | 'ocr'
  | 'sign'
  | 'redact'
  | 'annotate'
  | 'fill-form'
  | 'delete-pages'
  | 'extract-images'
  | 'pdfa'
  | 'ai'

export interface ToolConfig {
  id: ToolId;
  name: string;
  description: string;
  icon: string;
  accept: string[];
  maxFiles: number;
  color: string;
  gradient: string;
  category: 'convert' | 'organize' | 'optimize' | 'edit' | 'security';
}
