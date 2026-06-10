import { ToolId } from './types';

export interface WorkflowSuggestion {
  toolId: ToolId;
  label: string;
  reason: string;
  icon: string;
}

const workflowChains: Record<ToolId, WorkflowSuggestion[]> = {
  merge: [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce the size of your merged file', icon: 'Database' },
    { toolId: 'protect', label: 'Protect', reason: 'Add password protection to your merged PDF', icon: 'Lock' },
    { toolId: 'number-pages', label: 'Add Page Numbers', reason: 'Number the pages in your merged document', icon: 'Hash' },
  ],
  split: [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce file size of each split file', icon: 'Database' },
    { toolId: 'merge', label: 'Merge', reason: 'Recombine selected split files', icon: 'GitMerge' },
  ],
  compress: [
    { toolId: 'protect', label: 'Protect', reason: 'Secure your compressed PDF with a password', icon: 'Lock' },
    { toolId: 'merge', label: 'Merge', reason: 'Combine with other PDFs', icon: 'GitMerge' },
  ],
  rotate: [
    { toolId: 'compress', label: 'Compress', reason: 'Optimize file size after rotation', icon: 'Database' },
    { toolId: 'organize', label: 'Organize Pages', reason: 'Reorder or remove pages', icon: 'LayoutGrid' },
  ],
  watermark: [
    { toolId: 'protect', label: 'Protect', reason: 'Lock your watermarked PDF', icon: 'Lock' },
    { toolId: 'compress', label: 'Compress', reason: 'Reduce file size', icon: 'Database' },
  ],
  'number-pages': [
    { toolId: 'compress', label: 'Compress', reason: 'Optimize after adding page numbers', icon: 'Database' },
    { toolId: 'watermark', label: 'Watermark', reason: 'Add a watermark too', icon: 'Droplet' },
  ],
  organize: [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce size of your reorganized PDF', icon: 'Database' },
    { toolId: 'number-pages', label: 'Add Page Numbers', reason: 'Re-number the reordered pages', icon: 'Hash' },
    { toolId: 'protect', label: 'Protect', reason: 'Lock your organized PDF', icon: 'Lock' },
  ],
  protect: [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce the protected file size', icon: 'Database' },
  ],
  unlock: [
    { toolId: 'compress', label: 'Compress', reason: 'Optimize after unlocking', icon: 'Database' },
    { toolId: 'edit', label: 'Edit', reason: 'Now edit the unlocked PDF', icon: 'Edit3' },
  ],
  'pdf-to-jpg': [],
  'jpg-to-pdf': [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce the image-based PDF size', icon: 'Database' },
    { toolId: 'protect', label: 'Protect', reason: 'Secure your image PDF', icon: 'Lock' },
  ],
  edit: [
    { toolId: 'compress', label: 'Compress', reason: 'Optimize your edited PDF', icon: 'Database' },
    { toolId: 'protect', label: 'Protect', reason: 'Add password to your edits', icon: 'Lock' },
  ],
  'pdf-to-word': [],
  'word-to-pdf': [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce the converted PDF size', icon: 'Database' },
    { toolId: 'protect', label: 'Protect', reason: 'Secure your new PDF', icon: 'Lock' },
  ],
  'pdf-to-excel': [],
  'excel-to-pdf': [
    { toolId: 'compress', label: 'Compress', reason: 'Reduce the converted PDF size', icon: 'Database' },
  ],
  'pdf-to-powerpoint': [],
  'powerpoint-to-pdf': [
    { toolId: 'compress', label: 'Compress', reason: 'Optimize the converted PDF', icon: 'Database' },
  ],
  ocr: [
    { toolId: 'edit', label: 'Edit', reason: 'Edit the now-searchable text', icon: 'Edit3' },
    { toolId: 'compress', label: 'Compress', reason: 'Reduce size of searchable PDF', icon: 'Database' },
  ],
};

export function getWorkflowSuggestions(toolId: ToolId): WorkflowSuggestion[] {
  return workflowChains[toolId] || [];
}
