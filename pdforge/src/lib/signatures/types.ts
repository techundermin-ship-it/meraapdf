export type SignatureMethod = 'draw' | 'type' | 'upload';

export type FieldType = 'signature' | 'initials' | 'text' | 'date' | 'checkbox';

export interface SavedSignature {
  id: string;
  name: string;
  method: SignatureMethod;
  dataUrl: string;
  createdAt: number;
}

export interface SignatureField {
  id: string;
  type: FieldType;
  pageIndex: number;
  x: number;
  y: number;
  width: number;
  height: number;
  value?: string;
  required: boolean;
  signerName?: string;
  signatureDataUrl?: string;
}

export interface SigningSession {
  id: string;
  documentName: string;
  fields: SignatureField[];
  signerName: string;
  signerEmail?: string;
  status: 'draft' | 'in-progress' | 'completed';
  createdAt: number;
  completedAt?: number;
}

export interface AuditEntry {
  timestamp: number;
  action: string;
  details: string;
  ipHash?: string;
}
