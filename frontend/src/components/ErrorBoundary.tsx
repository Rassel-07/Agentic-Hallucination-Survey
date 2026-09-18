'use client';

import React, { Component, ErrorInfo, ReactNode } from 'react';
import { reportError } from '@/lib/api';
import { AlertTriangle, RefreshCw } from 'lucide-react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends Component<Props, State> {
  public state: State = {
    hasError: false,
    error: null,
  };

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    reportError('Unhandled React Rendering Exception', {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: null });
    if (typeof window !== 'undefined') {
      window.location.reload();
    }
  };

  public render() {
    if (this.state.hasError) {
      return (
        <div style={{
          minHeight: '60vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px',
        }}>
          <div className="glass-panel" style={{
            maxWidth: '560px',
            width: '100%',
            textAlign: 'center',
            padding: '40px 24px',
            border: '1px solid var(--fail-border)',
            background: 'var(--bg-surface)',
          }}>
            <AlertTriangle size={42} color="var(--fail-red)" style={{ marginBottom: 16 }} />
            <h3 style={{
              fontFamily: 'var(--font-serif)',
              fontSize: '1.4rem',
              color: 'var(--text-primary)',
              marginBottom: 10,
            }}>
              Something went wrong
            </h3>
            <p style={{
              color: 'var(--text-secondary)',
              fontSize: '0.9rem',
              lineHeight: 1.6,
              marginBottom: 24,
            }}>
              An unexpected interface error occurred during execution. Diagnostic telemetry has been recorded.
            </p>
            {this.state.error?.message && (
              <pre style={{
                background: 'var(--bg-subtle)',
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                fontSize: '0.8rem',
                color: 'var(--fail-red)',
                textAlign: 'left',
                overflowX: 'auto',
                marginBottom: 24,
                fontFamily: 'var(--font-mono)',
              }}>
                {this.state.error.message}
              </pre>
            )}
            <button
              className="btn-primary"
              onClick={this.handleReload}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <RefreshCw size={16} />
              <span>Reload Application</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
