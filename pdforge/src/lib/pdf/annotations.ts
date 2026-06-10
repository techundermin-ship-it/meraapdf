export type AnnotationType =
  | 'text'
  | 'highlight'
  | 'strikethrough'
  | 'underline'
  | 'freeform'
  | 'stamp'
  | 'image';

export interface Point {
  x: number;
  y: number;
}

export interface Annotation {
  id: string;
  type: AnnotationType;
  pageIndex: number;
  text?: string;
  fontSize?: number;
  fontFamily?: string;
  fontColor?: string;
  color?: string;
  opacity?: number;
  x: number;
  y: number;
  width?: number;
  height?: number;
  points?: Point[];
  strokeWidth?: number;
  stampText?: string;
  stampColor?: string;
  imageData?: string;
}

export interface PageAnnotations {
  pageIndex: number;
  annotations: Annotation[];
}

export function createAnnotation(
  type: AnnotationType,
  pageIndex: number,
  overrides: Partial<Annotation> = {}
): Annotation {
  return {
    id: crypto.randomUUID(),
    type,
    pageIndex,
    x: 100,
    y: 100,
    fontSize: 14,
    fontFamily: 'Helvetica',
    fontColor: '#000000',
    color: '#ffff00',
    opacity: 0.3,
    strokeWidth: 2,
    ...overrides,
  };
}
