'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Pen, Type, Upload, Undo2, Trash2, Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SignatureMethod } from '@/lib/signatures/types';

interface SignaturePadProps {
  onSave: (dataUrl: string, method: SignatureMethod) => void;
  onCancel: () => void;
  initialDataUrl?: string;
  width?: number;
  height?: number;
}

const signatureFonts = [
  'Dancing Script',
  'Great Vibes',
  'Pacifico',
  'Satisfy',
  'Sacramento',
];

export function SignaturePad({
  onSave,
  onCancel,
  initialDataUrl,
  width = 500,
  height = 200,
}: SignaturePadProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [method, setMethod] = useState<SignatureMethod>('draw');
  const [isDrawing, setIsDrawing] = useState(false);
  const [hasContent, setHasContent] = useState(false);
  const [typedText, setTypedText] = useState('');
  const [selectedFont, setSelectedFont] = useState(signatureFonts[0]);
  const [uploadPreview, setUploadPreview] = useState<string | null>(null);
  const [history, setHistory] = useState<ImageData[]>([]);

  useEffect(() => {
    const link = document.createElement('link');
    link.href = `https://fonts.googleapis.com/css2?family=${signatureFonts.map((f) => f.replace(/ /g, '+')).join('&family=')}&display=swap`;
    link.rel = 'stylesheet';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(30, height - 40);
    ctx.lineTo(width - 30, height - 40);
    ctx.stroke();
    ctx.setLineDash([]);
  }, [width, height]);

  useEffect(() => {
    if (method !== 'type') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(30, height - 40);
    ctx.lineTo(width - 30, height - 40);
    ctx.stroke();
    ctx.setLineDash([]);

    if (typedText) {
      ctx.fillStyle = '#111827';
      ctx.font = `48px '${selectedFont}', cursive`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(typedText, width / 2, height / 2 - 10);
      setHasContent(true);
    } else {
      setHasContent(false);
    }
  }, [method, typedText, selectedFont, width, height]);

  useEffect(() => {
    if (method !== 'upload' || !uploadPreview) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    const img = new Image();
    img.onload = () => {
      const scale = Math.min((width - 60) / img.width, (height - 60) / img.height);
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      ctx.drawImage(img, (width - drawW) / 2, (height - drawH) / 2, drawW, drawH);
      setHasContent(true);
    };
    img.src = uploadPreview;
  }, [method, uploadPreview, width, height]);

  const saveCanvasState = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    setHistory((prev) => [...prev, ctx.getImageData(0, 0, width, height)]);
  }, [width, height]);

  const getPos = (e: React.MouseEvent | React.TouchEvent) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
    return {
      x: ((clientX - rect.left) / rect.width) * width,
      y: ((clientY - rect.top) / rect.height) * height,
    };
  };

  const startDraw = (e: React.MouseEvent | React.TouchEvent) => {
    if (method !== 'draw') return;
    saveCanvasState();
    const pos = getPos(e);
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.strokeStyle = '#111827';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    setIsDrawing(true);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing || method !== 'draw') return;
    e.preventDefault();
    const pos = getPos(e);
    const ctx = canvasRef.current!.getContext('2d')!;
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();
    setHasContent(true);
  };

  const endDraw = () => {
    setIsDrawing(false);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const ctx = canvasRef.current!.getContext('2d')!;
    const lastState = history[history.length - 1];
    ctx.putImageData(lastState, 0, 0);
    setHistory((prev) => prev.slice(0, -1));
    if (history.length === 1) setHasContent(false);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#d1d5db';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(30, height - 40);
    ctx.lineTo(width - 30, height - 40);
    ctx.stroke();
    ctx.setLineDash([]);
    setHistory([]);
    setHasContent(false);
    setTypedText('');
    setUploadPreview(null);
  };

  const handleSave = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    onSave(dataUrl, method);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setUploadPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-4">
      <div className="flex gap-1 p-1 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)]">
        {([
          { id: 'draw' as const, label: 'Draw', icon: Pen },
          { id: 'type' as const, label: 'Type', icon: Type },
          { id: 'upload' as const, label: 'Upload', icon: Upload },
        ]).map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => {
                setMethod(tab.id);
                handleClear();
              }}
              className={cn(
                'flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all duration-200',
                method === tab.id
                  ? 'bg-[var(--accent)] text-white shadow-md'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon size={16} />
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="relative rounded-xl overflow-hidden border-2 border-[var(--border)] bg-white">
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className={cn('w-full touch-none', method === 'draw' && 'cursor-crosshair')}
          style={{ height: `${height}px` }}
          onMouseDown={startDraw}
          onMouseMove={draw}
          onMouseUp={endDraw}
          onMouseLeave={endDraw}
          onTouchStart={startDraw}
          onTouchMove={draw}
          onTouchEnd={endDraw}
        />
      </div>

      {method === 'type' && (
        <div className="space-y-3">
          <input
            type="text"
            value={typedText}
            onChange={(e) => setTypedText(e.target.value)}
            placeholder="Type your name..."
            maxLength={30}
            className="w-full bg-[var(--bg-primary)] border border-[var(--border)] rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
            autoFocus
          />
          <div className="flex gap-2 overflow-x-auto pb-1">
            {signatureFonts.map((font) => (
              <button
                key={font}
                onClick={() => setSelectedFont(font)}
                className={cn(
                  'px-4 py-2 rounded-lg border text-sm whitespace-nowrap transition-all',
                  selectedFont === font
                    ? 'border-[var(--accent)] bg-[var(--accent)]/10 text-[var(--accent)]'
                    : 'border-[var(--border)] text-[var(--text-secondary)]'
                )}
                style={{ fontFamily: `'${font}', cursive` }}
              >
                {typedText || font}
              </button>
            ))}
          </div>
        </div>
      )}

      {method === 'upload' && (
        <label className="flex items-center justify-center gap-2 py-3 rounded-xl border-2 border-dashed border-[var(--border)] hover:border-[var(--accent)] transition-colors cursor-pointer">
          <Upload size={16} className="text-[var(--text-secondary)]" />
          <span className="text-sm text-[var(--text-secondary)]">
            {uploadPreview ? 'Change image' : 'Upload signature image (PNG, JPG)'}
          </span>
          <input type="file" accept="image/png,image/jpeg" onChange={handleFileUpload} className="hidden" />
        </label>
      )}

      <div className="flex items-center gap-2">
        <button
          onClick={handleUndo}
          disabled={history.length === 0 && method === 'draw'}
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-card)] disabled:opacity-30 transition-all"
          title="Undo"
        >
          <Undo2 size={16} />
        </button>
        <button
          onClick={handleClear}
          className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-red-400 hover:bg-red-500/10 transition-all"
          title="Clear"
        >
          <Trash2 size={16} />
        </button>
        <div className="flex-1" />
        <button
          onClick={onCancel}
          className="px-4 py-2 rounded-lg text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          disabled={!hasContent}
          className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-medium bg-gradient-to-r from-indigo-500 to-purple-600 text-white disabled:opacity-40 hover:shadow-lg hover:shadow-indigo-500/20 transition-all"
        >
          <Check size={16} />
          Save Signature
        </button>
      </div>
    </div>
  );
}
