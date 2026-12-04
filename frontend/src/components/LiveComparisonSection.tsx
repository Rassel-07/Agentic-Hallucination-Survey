'use client';

import React, { useState } from 'react';
import { AnalyzeResponse } from '@/types';
import { ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import { ValidationBadge, GuardrailBadge, SteeringBadge } from '@/components/StatusBadges';

interface LiveComparisonSectionProps {
  data: AnalyzeResponse;
  modeLabel: 'Live Colab' | 'Sandbox';
}

export default function LiveComparisonSection({ data, modeLabel }: LiveComparisonSectionProps) {
  const [showRaw, setShowRaw] = useState(false);
  const [copied, setCopied] = useState(false);

  const { query, baseline, fivein1, comparison } = data;

  const baselineAnswer = baseline?.answer || '';
  const fivein1Answer = fivein1?.answer || fivein1?.final_answer || '';
  const intent = fivein1?.intent || 'unknown';
  const tools = fivein1?.tools_selected || [];
  const validationStatus = fivein1?.validation?.verdict || 'UNCERTAIN';
  const validationIssues = fivein1?.validation?.issues || [];
  const guardrailStatus = Boolean(fivein1?.guardrail?.passed);
  const steering = fivein1?.steering_action || 'ABSTAIN';

  const baselineLatency = comparison?.baseline_latency_ms ?? baseline?.latency_ms;
  const fivein1Latency = comparison?.fivein1_latency_ms ?? fivein1?.latency_ms;
  const baselineRisk = comparison?.baseline_risk ?? null;
  const fivein1Risk = comparison?.fivein1_risk ?? null;
  const riskReduction = comparison?.risk_reduction_pct ?? null;

  const baselineViolations = baseline?.violations || [];
  const baselineViolationCount = baseline?.violation_count ?? baselineViolations.length;
  const baselinePassed = baseline?.guardrail_passed !== undefined ? baseline.guardrail_passed : baselineViolationCount === 0;

  const handleCopyReport = async () => {
    const report = [
      `# 5in1 Audit (${modeLabel})`,
      `Query: ${query}`,
      `Intent: ${intent} | Steering: ${steering} | Judge: ${validationStatus}`,
      baselineRisk !== null && fivein1Risk !== null
        ? `HRS: ${baselineRisk.toFixed(4)} -> ${fivein1Risk.toFixed(4)} (-${riskReduction?.toFixed(1) ?? '0'}%)`
        : '',
      `\nBaseline:\n${baselineAnswer}`,
      `\n5in1 Grounded:\n${fivein1Answer}`,
    ]
      .filter(Boolean)
      .join('\n');

    try {
      await navigator.clipboard.writeText(report);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <section aria-label="Audit comparison" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* 4 Compact Stat Cards (numbers, label, comparison only) */}
      <div className="stat-row">
        <div className="stat-card">
          <div className="stat-label">Baseline risk (HRS)</div>
          <div className="stat-figure tabular">
            {baselineRisk !== null ? baselineRisk.toFixed(3) : '—'}
          </div>
          <div className="stat-delta">Unassisted Qwen3-8B</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">5in1 risk (HRS)</div>
          <div className="stat-figure tabular" style={{ color: 'var(--accent)' }}>
            {fivein1Risk !== null ? fivein1Risk.toFixed(3) : '—'}
          </div>
          <div className="stat-delta tabular">
            {riskReduction !== null ? `-${riskReduction.toFixed(1)}% vs baseline` : 'Grounded pipeline'}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Baseline latency</div>
          <div className="stat-figure tabular">
            {baselineLatency !== undefined ? `${baselineLatency} ms` : '—'}
          </div>
          <div className="stat-delta">Single forward pass</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">5in1 latency</div>
          <div className="stat-figure tabular">
            {fivein1Latency !== undefined ? `${fivein1Latency} ms` : '—'}
          </div>
          <div className="stat-delta tabular">
            {baselineLatency !== undefined && fivein1Latency !== undefined
              ? `+${fivein1Latency - baselineLatency} ms vs baseline`
              : '5-layer verification'}
          </div>
        </div>
      </div>

      {/* Side-by-Side Diff Ledger */}
      <div className="diff-grid">
        <article className="diff-pane">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="section-title">Unassisted baseline</div>
              <div className="meta-text">Qwen3-8B parametric memory</div>
            </div>
            <GuardrailBadge
              passed={baselinePassed}
              label={baselinePassed ? 'No violations' : `${baselineViolationCount} violation${baselineViolationCount === 1 ? '' : 's'}`}
            />
          </div>

          <div className="diff-body">{baselineAnswer}</div>

          {baselineViolations.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {baselineViolations.map((v, i) => (
                <span key={i} className="keycap-muted" style={{ color: 'var(--negative)' }}>
                  {v}
                </span>
              ))}
            </div>
          )}
        </article>

        <article className="diff-pane">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <div>
              <div className="section-title">5in1 grounded output</div>
              <div className="meta-text">
                {modeLabel} · Intent: {intent}
              </div>
            </div>
            <SteeringBadge action={steering} />
          </div>

          <div className="diff-body" style={{ background: 'var(--bg-surface)' }}>
            {fivein1Answer}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <ValidationBadge verdict={validationStatus} />
              <GuardrailBadge passed={guardrailStatus} />
              {tools.length > 0 && (
                <span className="status-tag">
                  Tools: <span className="mono">{tools.join(', ')}</span>
                </span>
              )}
            </div>

            <button
              type="button"
              className="btn-secondary"
              style={{ height: 32, padding: '0 10px', fontSize: 12 }}
              onClick={handleCopyReport}
            >
              {copied ? <Check size={14} strokeWidth={1.5} /> : <Copy size={14} strokeWidth={1.5} />}
              <span>{copied ? 'Copied' : 'Copy report'}</span>
            </button>
          </div>

          {validationIssues.length > 0 && (
            <div style={{ fontSize: 12, color: 'var(--text-secondary)', borderTop: '1px solid var(--border-hairline)', paddingTop: 10 }}>
              Judge notes: {validationIssues.join(' · ')}
            </div>
          )}
        </article>
      </div>

      {/* Collapsible Raw Payload */}
      <div className="surface-card" style={{ padding: '12px 16px' }}>
        <button
          type="button"
          onClick={() => setShowRaw(!showRaw)}
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--text-secondary)',
            fontFamily: 'inherit',
            fontSize: 13,
            fontWeight: 500,
          }}
        >
          <span>Raw response payload</span>
          {showRaw ? <ChevronUp size={16} strokeWidth={1.5} /> : <ChevronDown size={16} strokeWidth={1.5} />}
        </button>

        {showRaw && (
          <pre className="code-block" style={{ marginTop: 12, maxHeight: 320, overflowY: 'auto' }}>
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>
    </section>
  );
}
