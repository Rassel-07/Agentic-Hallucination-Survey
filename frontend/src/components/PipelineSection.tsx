'use client';

import React, { useState } from 'react';
import { AnalyzeResponse } from '@/types';
import { ValidationBadge, GuardrailBadge, SteeringBadge } from '@/components/StatusBadges';

interface PipelineSectionProps {
  data: AnalyzeResponse;
}

export default function PipelineSection({ data }: PipelineSectionProps) {
  const [selectedStep, setSelectedStep] = useState<number>(2);
  const { query, fivein1 } = data;

  const finalAnswer = fivein1?.answer || fivein1?.final_answer || '';
  const intent = fivein1?.intent || 'unknown';
  const tools = fivein1?.tools_selected || [];
  const ragContext = fivein1?.rag_context || 'No Graph-RAG triples retrieved.';
  const toolResults = fivein1?.tool_results || 'No SQLite tool executed.';
  const rawResponse = fivein1?.raw_response || 'No raw draft recorded.';
  const validationVerdict = fivein1?.validation?.verdict || 'UNCERTAIN';
  const validationConfidence = fivein1?.validation?.confidence ?? null;
  const validationIssues = fivein1?.validation?.issues || [];
  const guardrailPassed = Boolean(fivein1?.guardrail?.passed);
  const guardrailFlags = fivein1?.guardrail?.flags || {};
  const guardrailViolations = fivein1?.guardrail?.violations || [];
  const steeringAction = fivein1?.steering_action || 'ABSTAIN';
  const retries = fivein1?.retries ?? 0;

  const stages = [
    {
      step: 1,
      title: 'User query',
      meta: 'Input',
      content: <div className="code-block">{query}</div>,
    },
    {
      step: 2,
      title: 'Intent & routing',
      meta: intent,
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="status-tag">
            <span className={`dot ${intent === 'normal' ? 'online' : intent === 'ambiguous' ? 'sandbox' : 'fail'}`} />
            <span>Classified intent: {intent}</span>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>
            Routing decides whether ToolGate allows read-only SQLite queries or steers toward clarification or safe abstention.
          </p>
        </div>
      ),
    },
    {
      step: 3,
      title: 'Graph-RAG retrieval',
      meta: '22 triples',
      content: <div className="code-block">{ragContext}</div>,
    },
    {
      step: 4,
      title: 'ToolGate SQLite',
      meta: tools.length ? `${tools.length} tool` : 'Gated',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div className="meta-text">
            Selected tools: {tools.length ? tools.join(', ') : 'None'}
          </div>
          <div className="code-block">{toolResults}</div>
        </div>
      ),
    },
    {
      step: 5,
      title: 'Qwen3 generation',
      meta: 'Draft',
      content: <div className="code-block">{rawResponse}</div>,
    },
    {
      step: 6,
      title: 'Dual-agent judges',
      meta: validationVerdict.toLowerCase(),
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <ValidationBadge verdict={validationVerdict} />
            {validationConfidence !== null && (
              <span className="meta-text tabular">Confidence: {(validationConfidence * 100).toFixed(0)}%</span>
            )}
          </div>
          {validationIssues.length > 0 ? (
            <div className="code-block">{validationIssues.join('\n')}</div>
          ) : (
            <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
              Factuality Judge and Scope/Consistency Judge verified the draft against retrieved evidence.
            </p>
          )}
        </div>
      ),
    },
    {
      step: 7,
      title: 'Regex guardrails',
      meta: guardrailPassed ? 'Pass' : 'Flagged',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <GuardrailBadge passed={guardrailPassed} />
          {Object.keys(guardrailFlags).length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 8 }}>
              {Object.entries(guardrailFlags).map(([rule, ok]) => (
                <div
                  key={rule}
                  className="mono"
                  style={{
                    padding: '8px 10px',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid var(--border-hairline)',
                    background: 'var(--bg-surface)',
                    fontSize: 12,
                    color: ok ? 'var(--positive)' : 'var(--negative)',
                  }}
                >
                  {ok ? 'Pass' : 'Fail'} · {rule}
                </div>
              ))}
            </div>
          )}
          {guardrailViolations.length > 0 && (
            <div className="code-block">{guardrailViolations.join(', ')}</div>
          )}
        </div>
      ),
    },
    {
      step: 8,
      title: 'Agent steering',
      meta: steeringAction.toLowerCase(),
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <SteeringBadge action={steeringAction} />
            <span className="meta-text tabular">Retries: {retries}</span>
          </div>
          <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
            {steeringAction === 'PASS'
              ? 'Draft passed validation and deterministic guardrails without retry.'
              : steeringAction === 'RETRY'
              ? 'Feedback steering triggered a corrective re-generation to clarify ambiguity.'
              : 'Unsupported or out-of-scope request was routed to a grounded refusal.'}
          </p>
        </div>
      ),
    },
    {
      step: 9,
      title: 'Grounded output',
      meta: 'Final',
      content: (
        <div className="code-block" style={{ fontFamily: 'inherit', fontSize: 14 }}>
          {finalAnswer}
        </div>
      ),
    },
  ];

  const activeStage = stages.find((s) => s.step === selectedStep) || stages[1];

  return (
    <section className="surface-card" aria-label="Pipeline execution trace">
      <div className="section-head">
        <h2 className="section-title">Execution trace</h2>
        <span className="meta-text tabular">{fivein1.latency_ms} ms total</span>
      </div>

      <div className="pipeline-grid">
        <div className="stage-rail" role="tablist" aria-label="Pipeline stages">
          {stages.map((s) => {
            const isSelected = s.step === activeStage.step;
            return (
              <button
                key={s.step}
                type="button"
                role="tab"
                aria-selected={isSelected}
                className={`stage-btn ${isSelected ? 'active' : ''}`}
                onClick={() => setSelectedStep(s.step)}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span className="mono tabular" style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)', width: 16 }}>
                    {s.step}
                  </span>
                  <span>{s.title}</span>
                </span>
                <span className="meta-text">{s.meta}</span>
              </button>
            );
          })}
        </div>

        <div className="stage-detail" role="tabpanel">
          <div className="section-head" style={{ paddingBottom: 12, borderBottom: '1px solid var(--border-hairline)' }}>
            <h3 style={{ fontSize: 15, fontWeight: 500 }}>
              {activeStage.step}. {activeStage.title}
            </h3>
            <span className="meta-text">{activeStage.meta}</span>
          </div>
          {activeStage.content}
        </div>
      </div>
    </section>
  );
}
