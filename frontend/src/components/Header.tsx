'use client';

import React from 'react';
import { HealthResponse } from '@/types';
import { Terminal, BarChart2, Layers, Database, Settings } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isConnected: boolean;
  backendInfo: HealthResponse | null;
  onOpenConfig: () => void;
}

const NAV_ITEMS = [
  { id: 'inspector', label: 'Inference console', icon: Terminal, count: null },
  { id: 'evaluation', label: 'Evaluation', icon: BarChart2, count: '25' },
  { id: 'ablation', label: 'Ablation matrix', icon: Layers, count: '6' },
  { id: 'graph', label: 'Graph & dataset', icon: Database, count: '22' },
];

export default function Header({
  activeTab,
  setActiveTab,
  isConnected,
  backendInfo,
  onOpenConfig,
}: HeaderProps) {
  return (
    <>
      {/* Mobile Compact Header */}
      <div className="mobile-nav">
        <div className="brand-wordmark">
          <span className="brand-mark">5/1</span>
          <span>5in1 Hotel Agent</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          {NAV_ITEMS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`scenario-chip ${activeTab === item.id ? 'active' : ''}`}
              onClick={() => setActiveTab(item.id)}
            >
              <span>{item.label}</span>
            </button>
          ))}
          <button
            type="button"
            className="scenario-chip"
            onClick={onOpenConfig}
            aria-label="Configure Colab endpoint"
          >
            <span className={`dot ${isConnected ? 'online' : 'sandbox'}`} />
            <span>{isConnected ? 'Live' : 'Sandbox'}</span>
          </button>
        </div>
      </div>

      {/* Desktop 260px Sidebar */}
      <aside className="sidebar" aria-label="Primary navigation">
        <div>
          <div className="sidebar-brand">
            <div className="brand-wordmark">
              <span className="brand-mark">5/1</span>
              <span>5in1 Hotel Agent</span>
            </div>
            <div className="brand-meta mono tabular">Qwen3-8B · 119,390 rows</div>
          </div>

          <div className="nav-section-label">Workbench</div>
          <nav className="nav-list">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  className={`nav-row ${isActive ? 'active' : ''}`}
                  onClick={() => setActiveTab(item.id)}
                >
                  <span className="nav-row-left">
                    <span className="nav-icon-box" aria-hidden="true">
                      <Icon size={16} strokeWidth={1.5} />
                    </span>
                    <span>{item.label}</span>
                  </span>
                  {item.count && <span className="nav-count tabular">{item.count}</span>}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="sidebar-footer">
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 12, color: 'var(--text-muted)' }}>
              <span>5-layer protection</span>
              <span className="mono tabular">Active</span>
            </div>
            <div className="layer-strip" title="Graph-RAG · ToolGate · Judges · Guardrails · Steering">
              <span className="layer-pip on" />
              <span className="layer-pip on" />
              <span className="layer-pip on" />
              <span className="layer-pip on" />
              <span className="layer-pip on" />
            </div>
          </div>

          <button
            type="button"
            className="connection-btn"
            onClick={onOpenConfig}
            title={
              isConnected && backendInfo?.model_name
                ? `Connected to ${backendInfo.model_name}`
                : 'Configure live Colab Cloudflare Tunnel URL'
            }
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className={`dot ${isConnected ? 'online' : 'sandbox'}`} aria-hidden="true" />
              <span>{isConnected ? 'Live Colab GPU' : 'Sandbox mode'}</span>
            </span>
            <Settings size={14} strokeWidth={1.5} color="var(--text-muted)" aria-hidden="true" />
          </button>
        </div>
      </aside>
    </>
  );
}
