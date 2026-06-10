'use client';

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SignatureField, FieldType, SavedSignature } from '@/lib/signatures/types';
import { cn } from '@/lib/utils';
import { SignatureLibrary } from './SignatureLibrary';
import { format } from 'date-fns';

interface FieldPlacerProps {
  pages: { pageIndex: number; width: number; height: number; thumbnail: string }[];
  fields: SignatureField[];
  onFieldsChange: (fields: SignatureField[]) => void;
}

const fieldTypes: { type: FieldType; label: string; color: string }[] = [
  { type: 'signature', label: 'Signature', color: '#6366f1' },
  { type: 'initials', label: 'Initials', color: '#8b5cf6' },
  { type: 'text', label: 'Text', color: '#3b82f6' },
  { type: 'date', label: 'Date', color: '#22c55e' },
  { type: 'checkbox', label: 'Checkbox', color: '#f97316' },
];

export function FieldPlacer({ pages, fields, onFieldsChange }: FieldPlacerProps) {
  const [activeFieldType, setActiveFieldType] = useState<FieldType>('signature');
  const [editingField, setEditingField] = useState<string | null>(null);
  const [showSignatureLibrary, setShowSignatureLibrary] = useState(false);
  const [targetFieldId, setTargetFieldId] = useState<string | null>(null);

  const handlePageClick = useCallback(
    (pageIndex: number, e: React.MouseEvent, pageWidth: number, pageHeight: number) => {
      const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * pageWidth;
      const y = ((e.clientY - rect.top) / rect.height) * pageHeight;

      const newField: SignatureField = {
        id: crypto.randomUUID(),
        type: activeFieldType,
        pageIndex,
        x: x - 50,
        y: y - 15,
        width:
          activeFieldType === 'signature'
            ? 200
            : activeFieldType === 'initials'
            ? 80
            : activeFieldType === 'checkbox'
            ? 24
            : 150,
        height:
          activeFieldType === 'signature'
            ? 50
            : activeFieldType === 'initials'
            ? 40
            : activeFieldType === 'checkbox'
            ? 24
            : 30,
        required: true,
        value:
          activeFieldType === 'date'
            ? format(new Date(), 'MM/dd/yyyy')
            : activeFieldType === 'checkbox'
            ? 'unchecked'
            : '',
      };

      onFieldsChange([...fields, newField]);

      if (activeFieldType === 'signature' || activeFieldType === 'initials') {
        setTargetFieldId(newField.id);
        setShowSignatureLibrary(true);
      } else {
        setEditingField(newField.id);
      }
    },
    [activeFieldType, fields, onFieldsChange]
  );

  const handleSignatureSelect = useCallback(
    (sig: SavedSignature) => {
      if (targetFieldId) {
        onFieldsChange(
          fields.map((f) =>
            f.id === targetFieldId
              ? { ...f, signatureDataUrl: sig.dataUrl, value: sig.name }
              : f
          )
        );
      }
      setShowSignatureLibrary(false);
      setTargetFieldId(null);
    },
    [targetFieldId, fields, onFieldsChange]
  );

  const handleFieldUpdate = useCallback(
    (id: string, updates: Partial<SignatureField>) => {
      onFieldsChange(fields.map((f) => (f.id === id ? { ...f, ...updates } : f)));
    },
    [fields, onFieldsChange]
  );

  const handleDeleteField = useCallback(
    (id: string) => {
      onFieldsChange(fields.filter((f) => f.id !== id));
    },
    [fields, onFieldsChange]
  );

  const fieldTypeColor = (type: FieldType) =>
    fieldTypes.find((ft) => ft.type === type)?.color || '#6366f1';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {fieldTypes.map((ft) => (
          <button
            key={ft.type}
            onClick={() => setActiveFieldType(ft.type)}
            className={cn(
              'flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium border transition-all duration-200',
              activeFieldType === ft.type
                ? 'text-white shadow-md'
                : 'text-[var(--text-secondary)] border-[var(--border)] hover:border-[var(--text-secondary)]/30'
            )}
            style={
              activeFieldType === ft.type
                ? { backgroundColor: ft.color, borderColor: ft.color }
                : undefined
            }
          >
            {ft.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-[var(--text-secondary)]">
        Click anywhere on the page to place a {activeFieldType} field
      </p>

      <div className="space-y-4 max-h-[500px] overflow-y-auto">
        {pages.map((page) => {
          const pageFields = fields.filter((f) => f.pageIndex === page.pageIndex);
          return (
            <div key={page.pageIndex} className="flex flex-col items-center">
              <span className="text-xs text-[var(--text-secondary)] mb-1.5">
                Page {page.pageIndex + 1}
              </span>
              <div
                className="relative border border-[var(--border)] rounded-lg overflow-hidden cursor-crosshair shadow-md"
                style={{ width: '100%', maxWidth: page.width, aspectRatio: `${page.width}/${page.height}` }}
                onClick={(e) => handlePageClick(page.pageIndex, e, page.width, page.height)}
              >
                <img src={page.thumbnail} alt={`Page ${page.pageIndex + 1}`} className="w-full h-full object-contain" draggable={false} />

                {pageFields.map((field) => (
                  <div
                    key={field.id}
                    className={cn(
                      'absolute border-2 rounded-md cursor-pointer group transition-all duration-150 hover:shadow-lg flex items-center justify-center',
                      editingField === field.id && 'ring-2 ring-[var(--accent)]'
                    )}
                    style={{
                      left: `${(field.x / page.width) * 100}%`,
                      top: `${(field.y / page.height) * 100}%`,
                      width: `${(field.width / page.width) * 100}%`,
                      height: `${(field.height / page.height) * 100}%`,
                      borderColor: fieldTypeColor(field.type),
                      backgroundColor: `${fieldTypeColor(field.type)}15`,
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      if (field.type === 'signature' || field.type === 'initials') {
                        setTargetFieldId(field.id);
                        setShowSignatureLibrary(true);
                      } else if (field.type === 'checkbox') {
                        handleFieldUpdate(field.id, { value: field.value === 'checked' ? 'unchecked' : 'checked' });
                      } else {
                        setEditingField(field.id);
                      }
                    }}
                  >
                    {field.signatureDataUrl ? (
                      <img src={field.signatureDataUrl} alt="Signature" className="max-w-full max-h-full object-contain p-1" />
                    ) : field.type === 'checkbox' ? (
                      <div className="w-4 h-4 border-2 rounded-sm flex items-center justify-center" style={{ borderColor: fieldTypeColor(field.type) }}>
                        {field.value === 'checked' && <span className="text-xs">✓</span>}
                      </div>
                    ) : editingField === field.id ? (
                      <input
                        autoFocus
                        type="text"
                        value={field.value || ''}
                        onChange={(e) => handleFieldUpdate(field.id, { value: e.target.value })}
                        onBlur={() => setEditingField(null)}
                        onKeyDown={(e) => e.key === 'Enter' && setEditingField(null)}
                        className="w-full bg-transparent text-xs text-center outline-none px-1"
                        placeholder={`Enter ${field.type}...`}
                      />
                    ) : (
                      <span className="text-xs text-center px-1 truncate" style={{ color: fieldTypeColor(field.type) }}>
                        {field.value || field.type}
                      </span>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDeleteField(field.id);
                      }}
                      className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-red-500 text-white text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity shadow-md"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {fields.length > 0 && (
        <p className="text-xs text-[var(--text-secondary)] text-center">
          {fields.length} field{fields.length !== 1 ? 's' : ''} placed
          {fields.filter((f) => f.required && !f.value && !f.signatureDataUrl).length > 0 && (
            <span className="text-amber-400 ml-2">
              ({fields.filter((f) => f.required && !f.value && !f.signatureDataUrl).length} unfilled)
            </span>
          )}
        </p>
      )}

      <AnimatePresence>
        {showSignatureLibrary && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4" onClick={() => setShowSignatureLibrary(false)}>
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="glass rounded-2xl p-6 w-full max-w-lg max-h-[80vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold mb-4">Choose Signature</h3>
              <SignatureLibrary onSelect={handleSignatureSelect} onClose={() => setShowSignatureLibrary(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
