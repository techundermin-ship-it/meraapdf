export type AnnotationType =
  | 'highlight'
  | 'underline'
  | 'strikethrough'
  | 'sticky-note'
  | 'freehand'
  | 'rectangle'
  | 'ellipse'
  | 'arrow'
  | 'text-comment';

export interface Annotation {
  id: string;
  type: AnnotationType;
  pageIndex: number;
  // Bounding box (normalized 0-1 relative to page dimensions)
  x: number;
  y: number;
  width: number;
  height: number;
  // Styling
  color: string;
  opacity: number;
  strokeWidth: number;
  // Content
  text?: string;
  // Freehand points (normalized 0-1)
  points?: { x: number; y: number }[];
  // Arrow endpoints
  endX?: number;
  endY?: number;
  // Metadata
  author: string;
  createdAt: number;
  modifiedAt: number;
}

export interface AnnotationStyle {
  color: string;
  opacity: number;
  strokeWidth: number;
}

export const defaultAnnotationStyles: Record<AnnotationType, AnnotationStyle> = {
  'highlight': { color: '#facc15', opacity: 0.35, strokeWidth: 0 },
  'underline': { color: '#3b82f6', opacity: 1, strokeWidth: 2 },
  'strikethrough': { color: '#ef4444', opacity: 1, strokeWidth: 2 },
  'sticky-note': { color: '#fde68a', opacity: 1, strokeWidth: 0 },
  'freehand': { color: '#ef4444', opacity: 1, strokeWidth: 2 },
  'rectangle': { color: '#3b82f6', opacity: 1, strokeWidth: 2 },
  'ellipse': { color: '#8b5cf6', opacity: 1, strokeWidth: 2 },
  'arrow': { color: '#10b981', opacity: 1, strokeWidth: 2 },
  'text-comment': { color: '#1e1e1e', opacity: 1, strokeWidth: 0 },
};

export const annotationColors = [
  '#facc15', '#f97316', '#ef4444', '#ec4899', '#8b5cf6',
  '#3b82f6', '#06b6d4', '#10b981', '#6b7280', '#1e1e1e',
];
export type AnnotationType =
  | 'highlight'
  | 'underline'
  | 'strikethrough'
  | 'sticky-note'
  | 'freehand'
  | 'rectangle'
  | 'ellipse'
  | 'arrow'
  | 'text-comment';

export interface Annotation {
  id: string;
  type: AnnotationType;
  pageIndex: number;
  // Bounding box (normalized 0-1 relative to page dimensions)
  x: number;
  y: number;
  width: number;
  height: number;
  // Styling
  color: string;
  opacity: number;
  strokeWidth: number;
  // Content
  text?: string; // For sticky notes, text comments
  // Freehand points (normalized 0-1)
  points?: { x: number; y: number }[];
  // Arrow endpoints
  endX?: number;
  endY?: number;
  // Metadata
  author: string;
  createdAt: number;
  modifiedAt: number;
}

export interface AnnotationStyle {
  color: string;
  opacity: number;
  strokeWidth: number;
}

export const defaultAnnotationStyles: Record<AnnotationType, AnnotationStyle> = {
  'highlight': { color: '#facc15', opacity: 0.35, strokeWidth: 0 },
  'underline': { color: '#3b82f6', opacity: 1, strokeWidth: 2 },
  'strikethrough': { color: '#ef4444', opacity: 1, strokeWidth: 2 },
  'sticky-note': { color: '#fde68a', opacity: 1, strokeWidth: 0 },
  'freehand': { color: '#ef4444', opacity: 1, strokeWidth: 2 },
  'rectangle': { color: '#3b82f6', opacity: 1, strokeWidth: 2 },
  'ellipse': { color: '#8b5cf6', opacity: 1, strokeWidth: 2 },
  'arrow': { color: '#10b981', opacity: 1, strokeWidth: 2 },
  'text-comment': { color: '#1e1e1e', opacity: 1, strokeWidth: 0 },
};

export const annotationColors = [
  '#facc15', '#f97316', '#ef4444', '#ec4899', '#8b5cf6',
  '#3b82f6', '#06b6d4', '#10b981', '#6b7280', '#1e1e1e',
];
