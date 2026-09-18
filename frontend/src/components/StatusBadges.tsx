'use client';

import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, RotateCw, Ban } from 'lucide-react';

interface ValidationBadgeProps {
  verdict?: string;
  className?: string;
}

export function ValidationBadge({ verdict, className = '' }: ValidationBadgeProps) {
  const v = (verdict || '').toUpperCase();
  if (v === 'VALID') {
    return (
      <span className={`step-badge pass ${className}`.trim()}>
        <CheckCircle2 size={12} /> VALID
      </span>
    );
  }
  if (v === 'INVALID') {
    return (
      <span className={`step-badge fail ${className}`.trim()}>
        <XCircle size={12} /> INVALID
      </span>
    );
  }
  return (
    <span className={`step-badge retry ${className}`.trim()}>
      <AlertTriangle size={12} /> UNCERTAIN
    </span>
  );
}

interface GuardrailBadgeProps {
  passed: boolean;
  label?: string;
  className?: string;
}

export function GuardrailBadge({ passed, label, className = '' }: GuardrailBadgeProps) {
  const text = label || (passed ? 'PASS' : 'FAIL');
  return passed ? (
    <span className={`step-badge pass ${className}`.trim()}>
      <CheckCircle2 size={12} /> {text}
    </span>
  ) : (
    <span className={`step-badge fail ${className}`.trim()}>
      <XCircle size={12} /> {text}
    </span>
  );
}

interface SteeringBadgeProps {
  action?: string;
  prefix?: string;
  className?: string;
}

export function SteeringBadge({ action, prefix, className = '' }: SteeringBadgeProps) {
  const a = (action || '').toUpperCase();
  const label = prefix ? `${prefix}: ${a}` : a;

  if (a === 'PASS') {
    return (
      <span className={`step-badge pass ${className}`.trim()}>
        <CheckCircle2 size={12} /> {label}
      </span>
    );
  }
  if (a === 'RETRY') {
    return (
      <span className={`step-badge retry ${className}`.trim()}>
        <RotateCw size={12} /> {label}
      </span>
    );
  }
  return (
    <span className={`step-badge abstain ${className}`.trim()}>
      <Ban size={12} /> {label || (prefix ? `${prefix}: ABSTAIN` : 'ABSTAIN')}
    </span>
  );
}
