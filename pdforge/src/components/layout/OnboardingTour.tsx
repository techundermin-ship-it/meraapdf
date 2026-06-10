'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ArrowLeft, Sparkles } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface TourStep {
  title: string;
  description: string;
}

const tourSteps: TourStep[] = [
  {
    title: 'Welcome to PDForge!',
    description: 'Free, unlimited PDF tools that run 100% in your browser. Your files never leave your device.',
  },
  {
    title: 'Pick a Tool',
    description: 'Choose from 20+ tools organized by category: Convert, Organize, Optimize, Edit, and Security.',
  },
  {
    title: 'Upload Your Files',
    description: 'Drag and drop files or click to browse. All processing happens locally — nothing is uploaded.',
  },
  {
    title: 'Customize Options',
    description: 'Each tool has specific options like OCR language, annotation settings, or compression level.',
  },
  {
    title: 'Download Results',
    description: 'After processing, download your files instantly and continue your workflow with suggested tools.',
  },
  {
    title: '100% Private',
    description: 'Your files never leave your browser. No servers, no uploads, no tracking — that is our promise.',
  },
];

export function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const hasSeenTour = localStorage.getItem('pdforge-tour-seen');
    if (!hasSeenTour) {
      const timer = setTimeout(() => setIsOpen(true), 1500);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleClose = () => {
    setIsOpen(false);
    localStorage.setItem('pdforge-tour-seen', 'true');
  };

  const handleNext = () => {
    if (step < tourSteps.length - 1) {
      setStep(step + 1);
    } else {
      handleClose();
    }
  };

  const handlePrev = () => {
    if (step > 0) setStep(step - 1);
  };

  const current = tourSteps[step];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[300] bg-black/50 backdrop-blur-sm"
            onClick={handleClose}
          />

          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-[305] w-full max-w-md mx-4"
          >
            <div className="glass rounded-2xl p-8 shadow-2xl">
              <button
                onClick={handleClose}
                className="absolute top-4 right-4 p-1.5 rounded-lg hover:bg-[var(--bg-primary)] text-[var(--text-secondary)]"
              >
                <X size={18} />
              </button>

              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-5 shadow-lg shadow-indigo-500/20">
                <Sparkles size={22} className="text-white" />
              </div>

              <AnimatePresence mode="wait">
                <motion.div
                  key={step}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.2 }}
                >
                  <h2 className="text-xl font-bold mb-2">{current.title}</h2>
                  <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{current.description}</p>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-center gap-1.5 mt-6 mb-5">
                {tourSteps.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setStep(i)}
                    className={cn(
                      'h-1.5 rounded-full transition-all duration-300',
                      i === step ? 'w-6 bg-[var(--accent)]' : 'w-1.5 bg-[var(--border)] hover:bg-[var(--text-secondary)]'
                    )}
                  />
                ))}
              </div>

              <div className="flex items-center justify-between">
                <div>
                  {step > 0 && (
                    <Button variant="ghost" size="sm" onClick={handlePrev}>
                      <ArrowLeft size={14} className="mr-1" />
                      Back
                    </Button>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="sm" onClick={handleClose}>Skip</Button>
                  <Button size="sm" onClick={handleNext}>
                    {step === tourSteps.length - 1 ? 'Get started' : 'Next'}
                    {step < tourSteps.length - 1 && <ArrowRight size={14} className="ml-1" />}
                  </Button>
                </div>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
