'use client';

import React from 'react';

interface ValidationBadgeProps {
  verdict?: string;
}

export function ValidationBadge({ verdict }: ValidationBadgeProps) {
  const v = (verdict || '').toUpperCase();
  const dotClass = v === 'VALID' ? 'online' : v === 'INVALID' ? 'fail' : 'sandbox';
  const label = v === 'VALID' ? 'Valid' : v === 'INVALID' ? 'Invalid' : 'Uncertain';

  return (
    <span className="status-tag">
      <span className={`dot ${dotClass}`} aria-hidden="true" />
      <span>Judge: {label}</span>
    </span>
  );
}

interface GuardrailBadgeProps {
  passed: boolean;
  label?: string;
}

export function GuardrailBadge({ passed, label }: GuardrailBadgeProps) {
  const text = label || (passed ? 'Guardrails passed' : 'Guardrail violation');
  return (
    <span className="status-tag">
      <span className={`dot ${passed ? 'online' : 'fail'}`} aria-hidden="true" />
      <span>{text}</span>
    </span>
  );
}

interface SteeringBadgeProps {
  action?: string;
}

export function SteeringBadge({ action }: SteeringBadgeProps) {
  const a = (action || 'ABSTAIN').toUpperCase();
  const dotClass = a === 'PASS' ? 'online' : a === 'RETRY' ? 'sandbox' : 'accent';
  const text = a === 'PASS' ? 'Pass' : a === 'RETRY' ? 'Retry' : 'Abstain';

  return (
    <span className="status-tag">
      <span className={`dot ${dotClass}`} aria-hidden="true" />
      <span>Steering: {text}</span>
    </span>
  );
}
