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
  const ragContext = fivein1?.rag_context || 'No Graph RAG triples retrieved.';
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
      title: 'Intent and routing',
      meta: intent.replace('_', ' '),
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-100)' }}>
          <div className="status-tag">
            <span className={`dot ${intent === 'normal' ? 'online' : intent === 'ambiguous' ? 'sandbox' : 'fail'}`} />
            <span>Classified intent: {intent.replace('_', ' ')}</span>
          </div>
          <p className="body-6" style={{ color: 'var(--text-secondary)' }}>
            Routing decides whether ToolGate permits read only SQLite queries or steers toward clarification or safe abstention.
          </p>
        </div>
      ),
    },
    {
      step: 3,
      title: 'Graph RAG retrieval',
      meta: '22 triples',
      content: <div className="code-block">{ragContext}</div>,
    },
    {
      step: 4,
      title: 'ToolGate SQLite',
      meta: tools.length ? `${tools.length} tool` : 'Gated',
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-100)' }}>
          <div className="caption-5 mono" style={{ color: 'var(--text-muted)' }}>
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
      title: 'Dual agent judges',
      meta: validationVerdict.toLowerCase(),
      content: (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-100)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-200)' }}>
            <ValidationBadge verdict={validationVerdict} />
            {validationConfidence !== null && (
              <span className="caption-5 mono tabular" style={{ color: 'var(--text-muted)' }}>
                Confidence: {(validationConfidence * 100).toFixed(0)}%
              </span>
            )}
          </div>
          {validationIssues.length > 0 ? (
            <div className="code-block">{validationIssues.join('\n')}</div>
          ) : (
            <p className="body-6" style={{ color: 'var(--text-secondary)' }}>
              Factuality Judge and Scope Judge verified the draft against retrieved evidence.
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-100)' }}>
          <GuardrailBadge passed={guardrailPassed} />
          {Object.keys(guardrailFlags).length > 0 && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 'var(--s-75)' }}>
              {Object.entries(guardrailFlags).map(([rule, ok]) => (
                <div
                  key={rule}
                  className="mono caption-5"
                  style={{
                    padding: 'var(--s-75) var(--s-100)',
                    borderRadius: 'var(--r-sm)',
                    border: '1px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-100)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-200)' }}>
            <SteeringBadge action={steeringAction} />
            <span className="caption-5 mono tabular" style={{ color: 'var(--text-muted)' }}>
              Retries: {retries}
            </span>
          </div>
          <p className="body-6" style={{ color: 'var(--text-secondary)' }}>
            {steeringAction === 'PASS'
              ? 'Draft passed validation and deterministic guardrails without retry.'
              : steeringAction === 'RETRY'
              ? 'Feedback steering triggered a corrective generation to clarify ambiguity.'
              : 'Unsupported or out of scope request was routed to a grounded refusal.'}
          </p>
        </div>
      ),
    },
    {
      step: 9,
      title: 'Grounded output',
      meta: 'Final',
      content: (
        <div className="code-block body-6" style={{ fontFamily: 'inherit' }}>
          {finalAnswer}
        </div>
      ),
    },
  ];

  const activeStage = stages.find((s) => s.step === selectedStep) || stages[1];

  return (
    <section className="card-panel" aria-label="Pipeline execution trace">
      <div className="section-head">
        <h2 className="title-3">Execution trace</h2>
        <span className="caption-5 mono tabular" style={{ color: 'var(--text-muted)' }}>
          {fivein1.latency_ms} ms total
        </span>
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
                <span style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-75)' }}>
                  <span className="mono tabular" style={{ color: isSelected ? 'var(--accent)' : 'var(--text-muted)', width: 16 }}>
                    {s.step}
                  </span>
                  <span>{s.title}</span>
                </span>
                <span className="caption-5 mono" style={{ color: 'var(--text-muted)' }}>
                  {s.meta}
                </span>
              </button>
            );
          })}
        </div>

        <div className="card-inset" role="tabpanel" style={{ minHeight: 240 }}>
          <div className="section-head" style={{ paddingBottom: 'var(--s-100)', borderBottom: '1px solid var(--border-subtle)' }}>
            <h3 className="title-4">
              {activeStage.step}. {activeStage.title}
            </h3>
            <span className="caption-5 mono" style={{ color: 'var(--text-muted)' }}>
              {activeStage.meta}
            </span>
          </div>
          {activeStage.content}
        </div>
      </div>
    </section>
  );
}
