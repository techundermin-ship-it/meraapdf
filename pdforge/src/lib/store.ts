import { create } from 'zustand';
import { UploadedFile, ToolId } from './types';

interface AppState {
  files: UploadedFile[];
  currentTool: ToolId | null;
  isProcessing: boolean;
  globalProgress: number;
  addFiles: (files: File[]) => void;
  removeFile: (id: string) => void;
  reorderFiles: (from: number, to: number) => void;
  clearFiles: () => void;
  updateFile: (id: string, updates: Partial<UploadedFile>) => void;
  setCurrentTool: (tool: ToolId) => void;
  setProcessing: (v: boolean) => void;
  setGlobalProgress: (v: number) => void;
}

export const useAppStore = create<AppState>((set) => ({
  files: [],
  currentTool: null,
  isProcessing: false,
  globalProgress: 0,
  addFiles: (newFiles) =>
    set((s) => ({
      files: [
        ...s.files,
        ...newFiles.map((file) => ({
          id: crypto.randomUUID(),
          file,
          name: file.name,
          size: file.size,
          type: file.type,
          status: 'pending' as const,
          progress: 0,
        })),
      ],
    })),
  removeFile: (id) => set((s) => ({ files: s.files.filter((f) => f.id !== id) })),
  reorderFiles: (from, to) =>
    set((s) => {
      const f = [...s.files];
      const [moved] = f.splice(from, 1);
      f.splice(to, 0, moved);
      return { files: f };
    }),
  clearFiles: () => set({ files: [], isProcessing: false, globalProgress: 0 }),
  updateFile: (id, updates) =>
    set((s) => ({
      files: s.files.map((f) => (f.id === id ? { ...f, ...updates } : f)),
    })),
  setCurrentTool: (tool) => set({ currentTool: tool }),
  setProcessing: (v) => set({ isProcessing: v }),
  setGlobalProgress: (v) => set({ globalProgress: v }),
}));
