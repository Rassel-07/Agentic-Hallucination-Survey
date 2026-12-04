'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { getKnowledgeGraph, getDatasetStats } from '@/lib/api';
import { EMPIRICAL_GRAPH_RESPONSE, EMPIRICAL_DATASET_STATS } from '@/data/empiricalFallback';
import { GraphResponse, DatasetStatsResponse } from '@/types';
import { RefreshCw } from 'lucide-react';

interface KnowledgeGraphViewerProps {
  isConnected: boolean;
}

interface FactTriple {
  subject: string;
  predicate: string;
  object: string;
}

export default function KnowledgeGraphViewer({ isConnected }: KnowledgeGraphViewerProps) {
  const [graphData, setGraphData] = useState<GraphResponse>(EMPIRICAL_GRAPH_RESPONSE);
  const [datasetStats, setDatasetStats] = useState<DatasetStatsResponse>(EMPIRICAL_DATASET_STATS);
  const [loading, setLoading] = useState(false);
  const [filterTerm, setFilterTerm] = useState('');
  const [subjectFilter, setSubjectFilter] = useState('ALL');

  const fetchData = useCallback(async () => {
    if (!isConnected) {
      setGraphData(EMPIRICAL_GRAPH_RESPONSE);
      setDatasetStats(EMPIRICAL_DATASET_STATS);
      return;
    }
    setLoading(true);
    try {
      const [gRes, sRes] = await Promise.all([getKnowledgeGraph(), getDatasetStats()]);
      if (gRes) setGraphData(gRes);
      if (sRes) setDatasetStats(sRes);
    } catch {
      // Keep empirical snapshot
    } finally {
      setLoading(false);
    }
  }, [isConnected]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const rawFacts = graphData?.facts || [];
  const normalizedFacts: FactTriple[] = rawFacts.map((item: any) => {
    if (typeof item === 'object' && item !== null && 'subject' in item) {
      return {
        subject: String(item.subject || ''),
        predicate: String(item.predicate || ''),
        object: String(item.object || ''),
      };
    }
    if (typeof item === 'string') {
      const parts = item.split('|').map((s) => s.trim());
      if (parts.length >= 3) {
        return { subject: parts[0], predicate: parts[1], object: parts.slice(2).join(' | ') };
      }
      return { subject: 'Hotel Knowledge', predicate: 'fact', object: item };
    }
    return { subject: 'Hotel Knowledge', predicate: 'attribute', object: JSON.stringify(item) };
  });

  const subjects = ['ALL', ...Array.from(new Set(normalizedFacts.map((f) => f.subject)))];

  const filteredFacts = normalizedFacts.filter((f) => {
    const matchesSubject = subjectFilter === 'ALL' || f.subject === subjectFilter;
    const q = filterTerm.trim().toLowerCase();
    const matchesSearch =
      !q ||
      f.subject.toLowerCase().includes(q) ||
      f.predicate.toLowerCase().includes(q) ||
      f.object.toLowerCase().includes(q);
    return matchesSubject && matchesSearch;
  });

  const totalRows = datasetStats?.total_rows || 119390;
  const hotels = Object.keys(datasetStats?.hotel_distribution || {});

  return (
    <div className="enter-fade" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Dataset Stats */}
      <div className="surface-card">
        <div className="section-head">
          <div>
            <h2 className="section-title">SQLite dataset summary</h2>
            <div className="meta-text tabular">{totalRows.toLocaleString()} historical booking records</div>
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

        <div className="diff-grid">
          {hotels.map((hotel) => {
            const count = datasetStats.hotel_distribution[hotel] || 0;
            const sharePct = ((count / totalRows) * 100).toFixed(2);
            const cancelRate = datasetStats.cancellation_rates?.[hotel] ?? 0;
            const adr = datasetStats.adr_statistics?.[hotel];

            return (
              <div
                key={hotel}
                style={{
                  background: 'var(--bg-page)',
                  border: '1px solid var(--border-hairline)',
                  borderRadius: 'var(--r-md)',
                  padding: 16,
                }}
              >
                <div className="section-head" style={{ marginBottom: 12 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 500 }}>{hotel}</h3>
                  <span className="meta-text tabular">{sharePct}% share</span>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 12 }}>
                  <div>
                    <div className="meta-text">Bookings</div>
                    <div className="mono tabular" style={{ fontSize: 16, fontWeight: 500 }}>
                      {count.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="meta-text">Mean ADR</div>
                    <div className="mono tabular" style={{ fontSize: 16, fontWeight: 500, color: 'var(--accent)' }}>
                      €{adr ? adr.mean.toFixed(2) : '—'}
                    </div>
                  </div>
                  <div>
                    <div className="meta-text">Cancel rate</div>
                    <div className="mono tabular" style={{ fontSize: 16, fontWeight: 500 }}>
                      {cancelRate.toFixed(2)}%
                    </div>
                  </div>
                </div>

                <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', width: `${sharePct}%`, background: 'var(--accent)', borderRadius: 3 }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Knowledge Graph Triples */}
      <div className="surface-card">
        <div className="section-head">
          <div>
            <h2 className="section-title">Graph-RAG fact triples</h2>
            <div className="meta-text tabular">
              {filteredFacts.length} of {normalizedFacts.length} triples
            </div>
          </div>
          <input
            type="text"
            className="text-input"
            style={{ width: 240, height: 34, fontSize: 13 }}
            value={filterTerm}
            onChange={(e) => setFilterTerm(e.target.value)}
            placeholder="Search"
            aria-label="Search fact triples"
          />
        </div>

        <div className="chip-list" style={{ marginBottom: 16 }}>
          {subjects.map((sub) => (
            <button
              key={sub}
              type="button"
              className={`scenario-chip ${subjectFilter === sub ? 'active' : ''}`}
              onClick={() => setSubjectFilter(sub)}
            >
              {sub === 'ALL' ? 'All' : sub}
            </button>
          ))}
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Subject</th>
                <th>Predicate</th>
                <th>Object</th>
              </tr>
            </thead>
            <tbody>
              {filteredFacts.map((fact, idx) => (
                <tr key={`${fact.subject}-${fact.predicate}-${idx}`}>
                  <td style={{ fontWeight: 500 }}>{fact.subject}</td>
                  <td className="mono" style={{ color: 'var(--accent)' }}>{fact.predicate}</td>
                  <td className="mono" style={{ color: 'var(--text-secondary)' }}>{fact.object}</td>
                </tr>
              ))}
              {filteredFacts.length === 0 && (
                <tr>
                  <td colSpan={3} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 24 }}>
                    No matching triples
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
