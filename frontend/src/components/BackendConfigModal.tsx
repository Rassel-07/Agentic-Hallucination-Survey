'use client';

import React, { useState, useEffect } from 'react';
import { getBackendUrl, setBackendUrl, getEnvUrl, clearBackendUrlOverride, checkHealth } from '@/lib/api';
import { X } from 'lucide-react';

interface BackendConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConnected: () => void;
}

export default function BackendConfigModal({ isOpen, onClose, onConnected }: BackendConfigModalProps) {
  const [url, setUrl] = useState('');
  const [testing, setTesting] = useState(false);
  const [status, setStatus] = useState<{ success?: boolean; message?: string } | null>(null);
  const envUrl = getEnvUrl();

  useEffect(() => {
    if (isOpen) {
      setUrl(getBackendUrl());
      setStatus(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleResetToEnv = () => {
    clearBackendUrlOverride();
    const active = getBackendUrl();
    setUrl(active);
    setStatus({
      success: true,
      message: envUrl ? `Reset to ${envUrl}` : 'Cleared custom URL. Sandbox mode active.',
    });
    setTimeout(() => onConnected(), 350);
  };

  const handleTestAndSave = async () => {
    if (!url.trim()) return;
    setTesting(true);
    setStatus(null);

    const health = await checkHealth(url.trim());
    setTesting(false);

    if (health && (health.status === 'ok' || health.status === 'healthy' || health.model_loaded)) {
      setBackendUrl(url.trim(), envUrl.length > 0 && url.trim() !== envUrl);
      const modelLabel = health.model_name || 'Qwen3 8B';
      setStatus({
        success: true,
        message: `Connected to ${modelLabel}`,
      });
      setTimeout(() => {
        onConnected();
        onClose();
      }, 700);
    } else {
      setStatus({
        success: false,
        message: 'Could not reach backend. Verify your Colab FastAPI server and Cloudflare Tunnel.',
      });
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div className="modal-panel enter-fade" onClick={(e) => e.stopPropagation()}>
        <div className="section-head" style={{ marginBottom: 12 }}>
          <h2 id="modal-title" style={{ fontSize: 16, fontWeight: 500 }}>
            Colab inference endpoint
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="btn-secondary"
            style={{ width: 32, height: 32, padding: 0 }}
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>

        <p style={{ color: 'var(--text-secondary)', fontSize: 13, marginBottom: 16 }}>
          Enter the Cloudflare Tunnel URL from your Google Colab backend. When offline, the workbench uses pre-recorded empirical traces.
        </p>

        <div style={{ marginBottom: 16 }}>
          <label
            htmlFor="colab-url-input"
            style={{ display: 'block', fontSize: 12, color: 'var(--text-secondary)', marginBottom: 6 }}
          >
            Tunnel base URL
          </label>
          <input
            id="colab-url-input"
            type="url"
            className="text-input"
            style={{ width: '100%' }}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="https://xxxx-xxxx.trycloudflare.com"
          />
        </div>

        {status && (
          <div
            style={{
              padding: '10px 12px',
              borderRadius: 'var(--r-md)',
              fontSize: 13,
              marginBottom: 16,
              background: status.success ? 'var(--positive-tint)' : 'var(--negative-tint)',
              color: status.success ? 'var(--positive)' : 'var(--negative)',
            }}
          >
            {status.message}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn-secondary" onClick={handleResetToEnv}>
            {envUrl ? 'Reset to default' : 'Clear URL'}
          </button>

          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleTestAndSave}
              disabled={testing || !url.trim()}
            >
              {testing ? <span className="spinner" /> : null}
              <span>Test &amp; save</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
