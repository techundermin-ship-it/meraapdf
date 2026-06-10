'use client';

import { create } from 'zustand';
import { AnimatePresence, motion } from 'framer-motion';
import clsx from 'clsx';

interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface ToastState {
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  removeToast: (id: string) => void;
}

const useToastStore = create<ToastState>((set) => ({
  toasts: [],
  pushToast: (toast) =>
    set((state) => ({
      toasts: [
        ...state.toasts,
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
          ...toast,
        },
      ],
    })),
  removeToast: (id) =>
    set((state) => ({
      toasts: state.toasts.filter((toast) => toast.id !== id),
    })),
}));

const toastVariant = {
  initial: { opacity: 0, y: 16, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: 16, scale: 0.98 },
};

const typeStyles: Record<ToastItem['type'], string> = {
  success: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200',
  error: 'border-rose-500/30 bg-rose-500/10 text-rose-200',
  info: 'border-slate-500/30 bg-slate-800/90 text-slate-100',
};

export function useToast() {
  const pushToast = useToastStore((state) => state.pushToast);
  return {
    notifySuccess: (message: string) => pushToast({ message, type: 'success' }),
    notifyError: (message: string) => pushToast({ message, type: 'error' }),
    notifyInfo: (message: string) => pushToast({ message, type: 'info' }),
  };
}

export function ToastContainer() {
  const toasts = useToastStore((state) => state.toasts);
  const removeToast = useToastStore((state) => state.removeToast);

  return (
    <div className="pointer-events-none fixed right-4 top-4 z-50 flex w-full max-w-sm flex-col gap-3 px-2 sm:right-6 sm:px-0">
      <AnimatePresence>
        {toasts.map((toast) => (
          <motion.div
            key={toast.id}
            variants={toastVariant}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.16 }}
            className={clsx(
              'pointer-events-auto rounded-3xl border px-4 py-3 shadow-2xl shadow-slate-950/30',
              typeStyles[toast.type]
            )}
            onClick={() => removeToast(toast.id)}
          >
            <p className="text-sm leading-6">{toast.message}</p>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
