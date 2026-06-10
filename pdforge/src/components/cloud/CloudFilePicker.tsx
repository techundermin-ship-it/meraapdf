'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Cloud, FolderOpen, Download, X, Loader2, RefreshCw, Check } from 'lucide-react';
import { CloudProvider, CloudFile } from '@/lib/cloud/types';
import { cloudConfigs } from '@/lib/cloud/config';
import { getStoredAuth, initiateOAuth, clearAuth, handleOAuthCallback } from '@/lib/cloud/auth';
import { CloudClient } from '@/lib/cloud/client';
import { cn, formatFileSize } from '@/lib/utils';

interface CloudFilePickerProps {
  onFileSelected: (file: File) => void;
  onClose: () => void;
  accept?: string[];
}

export function CloudFilePicker({ onFileSelected, onClose, accept }: CloudFilePickerProps) {
  const [connectedProvider, setConnectedProvider] = useState<CloudProvider | null>(null);
  const [files, setFiles] = useState<CloudFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const callbackAuth = handleOAuthCallback();
    if (callbackAuth) {
      setConnectedProvider(callbackAuth.provider);
      loadFiles(callbackAuth.provider);
      return;
    }

    for (const provider of ['google-drive', 'dropbox', 'onedrive'] as CloudProvider[]) {
      const auth = getStoredAuth(provider);
      if (auth) {
        setConnectedProvider(provider);
        loadFiles(provider);
        break;
      }
    }
  }, []);

  const loadFiles = useCallback(async (provider: CloudProvider) => {
    setLoading(true);
    setError(null);
    try {
      const auth = getStoredAuth(provider);
      if (!auth) throw new Error('Not authenticated');
      const client = new CloudClient(auth);
      const fileList = await client.listFiles();
      setFiles(fileList.filter((f) => f.mimeType === 'application/pdf' || f.name.endsWith('.pdf')));
      setConnectedProvider(provider);
    } catch (err: any) {
      setError(err.message || 'Failed to load files');
    } finally {
      setLoading(false);
    }
  }, []);

  const handleConnect = (provider: CloudProvider) => {
    initiateOAuth(provider);
  };

  const handleDisconnect = () => {
    if (connectedProvider) {
      clearAuth(connectedProvider);
      setConnectedProvider(null);
      setFiles([]);
    }
  };

  const handleSelectFile = async (cloudFile: CloudFile) => {
    if (!connectedProvider) return;
    setDownloading(cloudFile.id);
    try {
      const auth = getStoredAuth(connectedProvider);
      if (!auth) throw new Error('Not authenticated');
      const client = new CloudClient(auth);
      const blob = await client.downloadFile(cloudFile.id);
      const file = new File([blob], cloudFile.name, { type: 'application/pdf' });
      onFileSelected(file);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to download file');
    } finally {
      setDownloading(null);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="glass rounded-2xl w-full max-w-lg max-h-[80vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-5 border-b border-[var(--border)]">
          <div className="flex items-center gap-2.5">
            <Cloud size={20} className="text-[var(--accent)]" />
            <h3 className="text-lg font-bold">Open from Cloud</h3>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-[var(--bg-card-hover)] transition-colors">
            <X size={18} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          {!connectedProvider ? (
            <div className="space-y-3">
              <p className="text-sm text-[var(--text-secondary)] mb-4">
                Connect a cloud storage service to open PDF files directly.
              </p>
              {cloudConfigs.map((config) => (
                <button
                  key={config.id}
                  onClick={() => handleConnect(config.id)}
                  className="w-full flex items-center gap-4 p-4 rounded-xl border border-[var(--border)] hover:border-[var(--text-secondary)]/30 transition-all text-left group"
                >
                  <div
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm"
                    style={{ backgroundColor: config.color }}
                  >
                    {config.name.charAt(0)}
                  </div>
                  <div className="flex-1">
                    <div className="text-sm font-medium group-hover:text-[var(--text-primary)] transition-colors">
                      {config.name}
                    </div>
                    <div className="text-xs text-[var(--text-secondary)]">Connect your account</div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium">
                    {cloudConfigs.find((c) => c.id === connectedProvider)?.name}
                  </span>
                  <span className="text-xs text-emerald-400 flex items-center gap-1">
                    <Check size={12} /> Connected
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => loadFiles(connectedProvider)}
                    className="p-1.5 rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-card-hover)] transition-colors"
                    title="Refresh"
                  >
                    <RefreshCw size={14} />
                  </button>
                  <button className="text-xs text-red-400 hover:text-red-300 transition-colors" onClick={handleDisconnect}>
                    Disconnect
                  </button>
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-300">
                  {error}
                </div>
              )}

              {loading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 size={24} className="text-[var(--accent)] animate-spin" />
                </div>
              ) : files.length === 0 ? (
                <div className="text-center py-12">
                  <FolderOpen size={32} className="mx-auto mb-3 text-[var(--text-secondary)]/30" />
                  <p className="text-sm text-[var(--text-secondary)]">No PDF files found</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  {files.map((file) => (
                    <button
                      key={file.id}
                      onClick={() => handleSelectFile(file)}
                      disabled={downloading === file.id}
                      className="w-full flex items-center gap-3 p-3 rounded-xl border border-[var(--border)] hover:border-[var(--accent)] transition-all text-left disabled:opacity-50"
                    >
                      <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center shrink-0">
                        <span className="text-xs font-bold text-red-400">PDF</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate">{file.name}</p>
                        <p className="text-xs text-[var(--text-secondary)]">
                          {formatFileSize(file.size)} &middot; {new Date(file.modifiedTime).toLocaleDateString()}
                        </p>
                      </div>
                      {downloading === file.id ? (
                        <Loader2 size={16} className="text-[var(--accent)] animate-spin" />
                      ) : (
                        <Download size={16} className="text-[var(--text-secondary)]" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
