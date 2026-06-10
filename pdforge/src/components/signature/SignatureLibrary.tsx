'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Check } from 'lucide-react';
import { SavedSignature } from '@/lib/signatures/types';
import { getSavedSignatures, deleteSignature, saveSignature } from '@/lib/signatures/storage';
import { SignaturePad } from './SignaturePad';
import { cn } from '@/lib/utils';

interface SignatureLibraryProps {
  onSelect: (signature: SavedSignature) => void;
  onClose: () => void;
}

export function SignatureLibrary({ onSelect, onClose }: SignatureLibraryProps) {
  const [signatures, setSignatures] = useState<SavedSignature[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadSignatures = useCallback(async () => {
    const sigs = await getSavedSignatures();
    setSignatures(sigs.sort((a, b) => b.createdAt - a.createdAt));
    setLoading(false);
  }, []);

  useEffect(() => {
    loadSignatures();
  }, [loadSignatures]);

  const handleSaveNew = async (dataUrl: string, method: any) => {
    const newSig: SavedSignature = {
      id: crypto.randomUUID(),
      name: 'My Signature',
      method,
      dataUrl,
      createdAt: Date.now(),
    };
    await saveSignature(newSig);
    setSignatures((prev) => [newSig, ...prev]);
    setIsCreating(false);
  };

  const handleDelete = async (id: string) => {
    await deleteSignature(id);
    setSignatures((prev) => prev.filter((s) => s.id !== id));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-6 h-6 border-2 border-[var(--accent)] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <AnimatePresence mode="wait">
        {isCreating ? (
          <motion.div key="create" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <SignaturePad onSave={handleSaveNew} onCancel={() => setIsCreating(false)} />
          </motion.div>
        ) : (
          <motion.div key="library" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
            <button onClick={() => setIsCreating(true)} className="w-full flex items-center justify-center gap-2 py-4 rounded-xl border-2 border-dashed border-[var(--border)] hover:border-[var(--accent)] text-sm text-[var(--text-secondary)] hover:text-[var(--accent)] transition-all">
              <Plus size={18} />
              Create new signature
            </button>

            {signatures.length === 0 ? (
              <p className="text-center text-sm text-[var(--text-secondary)] py-6">
                No saved signatures. Create one to get started.
              </p>
            ) : (
              <div className="space-y-2">
                <h4 className="text-xs font-medium text-[var(--text-secondary)] uppercase tracking-wider">
                  Your signatures
                </h4>
                {signatures.map((sig) => (
                  <div key={sig.id} className="flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-all group">
                    <div className="flex-1 bg-white rounded-lg p-2 min-h-[50px] flex items-center justify-center">
                      <img src={sig.dataUrl} alt="Signature" className="max-h-12 max-w-full object-contain" />
                    </div>
                    <button onClick={() => onSelect(sig)} className="p-2 rounded-lg text-[var(--accent)] hover:bg-[var(--accent)]/10 transition-colors" title="Use this signature">
                      <Check size={18} />
                    </button>
                    <button onClick={() => handleDelete(sig.id)} className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 opacity-0 group-hover:opacity-100 transition-all" title="Delete">
                      <Trash2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
