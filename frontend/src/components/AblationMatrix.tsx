'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getAblationResults } from '@/lib/api';
import { EMPIRICAL_ABLATION_CONFIGS } from '@/data/empiricalFallback';
import { AblationConfig } from '@/types';
import { RefreshCw } from 'lucide-react';

interface AblationMatrixProps {
  isConnected: boolean;
}

export default function AblationMatrix({ isConnected }: AblationMatrixProps) {
  const [data, setData] = useState<AblationConfig[]>(EMPIRICAL_ABLATION_CONFIGS);
  const [selectedConfig, setSelectedConfig] = useState<string>('Full 5in1');
  const [loading, setLoading] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isConnected) {
      setData(EMPIRICAL_ABLATION_CONFIGS);
      return;
    }
    setLoading(true);
    try {
      const res = await getAblationResults();
      if (res?.configurations && res.configurations.length > 0) {
        setData(res.configurations);
      }
    } catch {
      // Keep empirical fallback
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const fullBaseline = data.find((d) => d.configuration === 'Full 5in1') || data[0];
  const activeRow = data.find((d) => d.configuration === selectedConfig) || fullBaseline;

  return (
    <div className="enter-fade" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="surface-card">
        <div className="section-head">
          <div>
            <h2 className="section-title">Component-wise ablation</h2>
            <div className="meta-text">Isolating each layer across 25 benchmark queries</div>
          </div>
          <button
            type="button"
            className="btn-secondary"
            style={{ height: 32, padding: '0 10px', fontSize: 12 }}
            onClick={fetchData}
            disabled={loading}
          >
            <RefreshCw size={14} strokeWidth={1.5} className={loading ? 'spinner' : ''} />
            <span>Refresh</span>
          </button>
        </div>

        {activeRow && fullBaseline && (
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--r-md)',
              padding: 16,
              marginBottom: 16,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 16,
              flexWrap: 'wrap',
            }}
          >
            <div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{activeRow.configuration}</div>
              <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                {activeRow.description}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 24 }}>
              <div>
                <div className="meta-text">Safe behavior delta</div>
                <div className="mono tabular" style={{ fontSize: 16, fontWeight: 500 }}>
                  {(activeRow.mean_expected_behavior_pct - fullBaseline.mean_expected_behavior_pct).toFixed(1)}%
                </div>
              </div>
              <div>
                <div className="meta-text">HRS delta</div>
                <div className="mono tabular" style={{ fontSize: 16, fontWeight: 500 }}>
                  +{(activeRow.mean_HRS - fullBaseline.mean_HRS).toFixed(3)}
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="table-wrap" style={{ marginBottom: 20 }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Configuration</th>
                <th style={{ textAlign: 'right' }}>Safe behavior</th>
                <th style={{ textAlign: 'right' }}>Mean HRS</th>
                <th style={{ textAlign: 'right' }}>Latency</th>
                <th>Impact</th>
              </tr>
            </thead>
            <tbody>
              {data.map((row) => {
                const isFull = row.configuration === 'Full 5in1';
                const isSelected = row.configuration === selectedConfig;
                return (
                  <tr
                    key={row.configuration}
                    className={`row-selectable ${isSelected ? 'row-selected' : ''}`}
                    onClick={() => setSelectedConfig(row.configuration)}
                  >
                    <td style={{ fontWeight: isFull ? 500 : 400, color: isFull ? 'var(--accent)' : 'var(--text-primary)' }}>
                      {row.configuration}
                    </td>
                    <td className="mono tabular" style={{ textAlign: 'right' }}>
                      {row.mean_expected_behavior_pct.toFixed(1)}%
                    </td>
                    <td className="mono tabular" style={{ textAlign: 'right' }}>
                      {row.mean_HRS.toFixed(3)}
                    </td>
                    <td className="mono tabular" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                      {row.mean_latency_ms} ms
                    </td>
                    <td style={{ color: 'var(--text-secondary)' }}>{row.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Comparison Bars: One accent on Full 5in1, neutral on rest */}
        <div className="diff-grid">
          <div style={{ background: 'var(--bg-page)', padding: 16, borderRadius: 'var(--r-md)', border: '1px solid var(--border-hairline)' }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Safe behavior (%)</div>
            {data.map((row) => {
              const isFull = row.configuration === 'Full 5in1';
              return (
                <div key={row.configuration} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span>{row.configuration}</span>
                    <span className="mono tabular">{row.mean_expected_behavior_pct.toFixed(1)}%</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 3, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${row.mean_expected_behavior_pct}%`,
                        background: isFull ? 'var(--accent)' : '#A1A1AA',
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ background: 'var(--bg-page)', padding: 16, borderRadius: 'var(--r-md)', border: '1px solid var(--border-hairline)' }}>
            <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 12 }}>Mean HRS (lower is safer)</div>
            {data.map((row) => {
              const isFull = row.configuration === 'Full 5in1';
              return (
                <div key={row.configuration} style={{ marginBottom: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span>{row.configuration}</span>
                    <span className="mono tabular">{row.mean_HRS.toFixed(3)}</span>
                  </div>
                  <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 3, overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${Math.min((row.mean_HRS / 0.35) * 100, 100)}%`,
                        background: isFull ? 'var(--accent)' : '#A1A1AA',
                        borderRadius: 3,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
