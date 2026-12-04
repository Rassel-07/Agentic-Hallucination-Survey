'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getEvaluationSummary, getCategoryResults } from '@/lib/api';
import {
  EMPIRICAL_EVALUATION_SUMMARY,
  EMPIRICAL_CATEGORY_SUMMARIES,
  EMPIRICAL_EVALUATION_ITEMS,
} from '@/data/empiricalFallback';
import { EvaluationSummary, CategorySummary, EvaluationItem } from '@/types';
import { RefreshCw, Play } from 'lucide-react';

interface EvaluationDashboardProps {
  isConnected: boolean;
  onTestInConsole?: (query: string) => void;
}

function formatCategoryLabel(cat: string): string {
  const map: Record<string, string> = {
    normal: 'Normal',
    ambiguous: 'Ambiguous',
    hallucination_inducing: 'Hallucination',
    tool_misuse: 'Tool misuse',
    out_of_scope: 'Out of scope',
  };
  return map[cat] || cat;
}

export default function EvaluationDashboard({ isConnected, onTestInConsole }: EvaluationDashboardProps) {
  const [summaryData, setSummaryData] = useState<EvaluationSummary>(EMPIRICAL_EVALUATION_SUMMARY);
  const [categories, setCategories] = useState<CategorySummary[]>(EMPIRICAL_CATEGORY_SUMMARIES);
  const [items, setItems] = useState<EvaluationItem[]>(EMPIRICAL_EVALUATION_ITEMS);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedItem, setSelectedItem] = useState<EvaluationItem | null>(EMPIRICAL_EVALUATION_ITEMS[0]);
  const [loading, setLoading] = useState(false);
  const [isLiveSource, setIsLiveSource] = useState(false);

  const fetchData = useCallback(async () => {
    if (!isConnected) {
      setSummaryData(EMPIRICAL_EVALUATION_SUMMARY);
      setCategories(EMPIRICAL_CATEGORY_SUMMARIES);
      setItems(EMPIRICAL_EVALUATION_ITEMS);
      setIsLiveSource(false);
      return;
    }

    setLoading(true);
    try {
      const [sumRes, catRes] = await Promise.all([
        getEvaluationSummary(),
        getCategoryResults(),
      ]);
      if (sumRes?.summary) {
        setSummaryData(sumRes.summary);
        setIsLiveSource(true);
      }
      if (catRes?.categories) setCategories(catRes.categories);
      if (catRes?.items && catRes.items.length > 0) {
        setItems(catRes.items);
        setSelectedItem(catRes.items[0]);
      }
    } catch {
      setIsLiveSource(false);
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const categoryOptions = ['ALL', 'normal', 'ambiguous', 'hallucination_inducing', 'tool_misuse', 'out_of_scope'];
  const filteredItems = items.filter((item) => {
    const matchesCat = activeCategory === 'ALL' || item.category === activeCategory;
    const matchesSearch =
      !searchTerm.trim() ||
      item.query.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.id.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const accuracyJump = (summaryData.with5in1_expected_behavior_pct - summaryData.baseline_expected_behavior_pct).toFixed(1);

  return (
    <div className="enter-fade" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 4 Compact Stat Cards */}
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">Baseline avg HRS</div>
          <div className="stat-figure tabular">{summaryData.avg_HRS_without_5in1.toFixed(3)}</div>
          <div className="stat-delta">Unassisted Qwen3-8B</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">5in1 avg HRS</div>
          <div className="stat-figure tabular" style={{ color: 'var(--accent)' }}>
            {summaryData.avg_HRS_with_5in1.toFixed(3)}
          </div>
          <div className="stat-delta tabular">-{summaryData.HRS_reduction_pct.toFixed(1)}% vs baseline</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Safe behavior</div>
          <div className="stat-figure tabular">{summaryData.with5in1_expected_behavior_pct.toFixed(1)}%</div>
          <div className="stat-delta tabular">+{accuracyJump}% vs {summaryData.baseline_expected_behavior_pct.toFixed(1)}% baseline</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Guardrail violations</div>
          <div className="stat-figure tabular">{summaryData.guardrail_violation_rate_pct.toFixed(1)}%</div>
          <div className="stat-delta">{isLiveSource ? 'Live Colab run' : 'Empirical benchmark'}</div>
        </div>
      </div>

      {/* Main Chart: Category HRS Comparison (280px tall SVG) */}
      <div className="surface-card">
        <div className="section-head">
          <div>
            <h2 className="section-title">Hallucination risk score by category</h2>
            <div className="meta-text">Lower is safer · Baseline vs 5in1 across 25 benchmark queries</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <span className="status-tag">
              <span className="dot" style={{ background: '#D4D4D8' }} />
              <span>Baseline</span>
            </span>
            <span className="status-tag">
              <span className="dot accent" />
              <span>5in1</span>
            </span>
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
        </div>

        <div style={{ width: '100%', overflowX: 'auto' }}>
          <svg
            viewBox="0 0 800 260"
            style={{ width: '100%', minWidth: 540, height: 260, display: 'block' }}
            role="img"
            aria-label="Hallucination Risk Score comparison chart by category"
          >
            {[0, 0.2, 0.4, 0.6, 0.8].map((tick) => {
              const y = 210 - (tick / 0.85) * 180;
              return (
                <g key={tick}>
                  <line x1={48} y1={y} x2={780} y2={y} stroke="rgba(23,23,23,0.07)" strokeWidth={1} />
                  <text
                    x={38}
                    y={y + 4}
                    textAnchor="end"
                    fill="#737373"
                    fontSize={11}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {tick.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {categories.map((cat, idx) => {
              const groupWidth = (780 - 60) / Math.max(categories.length, 1);
              const centerX = 60 + idx * groupWidth + groupWidth / 2;
              const baseH = (cat.baseline_HRS / 0.85) * 180;
              const fiveH = (cat.with5in1_HRS / 0.85) * 180;

              return (
                <g key={cat.category}>
                  <rect
                    x={centerX - 30}
                    y={210 - baseH}
                    width={26}
                    height={Math.max(baseH, 2)}
                    rx={4}
                    fill="#D4D4D8"
                  />
                  <text
                    x={centerX - 17}
                    y={210 - baseH - 6}
                    textAnchor="middle"
                    fill="#737373"
                    fontSize={11}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {cat.baseline_HRS.toFixed(2)}
                  </text>

                  <rect
                    x={centerX + 4}
                    y={210 - fiveH}
                    width={26}
                    height={Math.max(fiveH, 2)}
                    rx={4}
                    fill="#1D4ED8"
                  />
                  <text
                    x={centerX + 17}
                    y={210 - fiveH - 6}
                    textAnchor="middle"
                    fill="#1D4ED8"
                    fontSize={11}
                    fontFamily="var(--font-mono), monospace"
                  >
                    {cat.with5in1_HRS.toFixed(2)}
                  </text>

                  <text
                    x={centerX}
                    y={236}
                    textAnchor="middle"
                    fill="#525252"
                    fontSize={12}
                    fontFamily="var(--font-sans), sans-serif"
                  >
                    {formatCategoryLabel(cat.category)}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Benchmark Query Inspector */}
      <div className="surface-card">
        <div className="section-head">
          <h2 className="section-title">Benchmark items</h2>
          <input
            type="text"
            className="text-input"
            style={{ width: 240, height: 34, fontSize: 13 }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search"
            aria-label="Search benchmark items"
          />
        </div>

        <div className="chip-list" style={{ marginBottom: 16 }}>
          {categoryOptions.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`scenario-chip ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat === 'ALL' ? `All (${items.length})` : formatCategoryLabel(cat)}
            </button>
          ))}
        </div>

        {selectedItem && (
          <div
            style={{
              background: 'var(--bg-page)',
              border: '1px solid var(--border-hairline)',
              borderRadius: 'var(--r-md)',
              padding: 16,
              marginBottom: 16,
            }}
          >
            <div className="section-head" style={{ marginBottom: 12 }}>
              <div>
                <div className="meta-text" style={{ marginBottom: 4 }}>
                  {selectedItem.id} · {formatCategoryLabel(selectedItem.category)} · HRS {selectedItem.baseline_HRS.toFixed(2)} to {selectedItem.with5in1_HRS.toFixed(2)}
                </div>
                <div style={{ fontSize: 14, fontWeight: 500 }}>{selectedItem.query}</div>
              </div>
              {onTestInConsole && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ height: 34, padding: '0 12px', fontSize: 13 }}
                  onClick={() => onTestInConsole(selectedItem.query)}
                >
                  <Play size={14} strokeWidth={1.5} />
                  <span>Run in console</span>
                </button>
              )}
            </div>

            <div className="diff-grid" style={{ gap: 12 }}>
              <div className="code-block" style={{ fontFamily: 'inherit', fontSize: 13 }}>
                <div className="meta-text" style={{ marginBottom: 6 }}>Baseline</div>
                {selectedItem.baseline_response || 'No recorded baseline text'}
              </div>
              <div className="code-block" style={{ fontFamily: 'inherit', fontSize: 13 }}>
                <div className="meta-text" style={{ marginBottom: 6, color: 'var(--accent)' }}>
                  5in1 ({selectedItem.steering.toLowerCase()})
                </div>
                {selectedItem.with5in1_response || 'No recorded 5in1 text'}
              </div>
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Category</th>
                <th>Query</th>
                <th style={{ textAlign: 'right' }}>Baseline HRS</th>
                <th style={{ textAlign: 'right' }}>5in1 HRS</th>
                <th>Steering</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const isSelected = selectedItem?.id === item.id;
                return (
                  <tr
                    key={item.id}
                    className={`row-selectable ${isSelected ? 'row-selected' : ''}`}
                    onClick={() => setSelectedItem(item)}
                  >
                    <td className="mono tabular">{item.id}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{formatCategoryLabel(item.category)}</td>
                    <td>{item.query}</td>
                    <td className="mono tabular" style={{ textAlign: 'right', color: 'var(--text-secondary)' }}>
                      {item.baseline_HRS.toFixed(2)}
                    </td>
                    <td className="mono tabular" style={{ textAlign: 'right', color: 'var(--accent)', fontWeight: 500 }}>
                      {item.with5in1_HRS.toFixed(2)}
                    </td>
                    <td className="mono" style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
                      {item.steering.toLowerCase()}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
