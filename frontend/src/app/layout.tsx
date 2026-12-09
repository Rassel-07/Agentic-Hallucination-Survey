import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import './globals.css';
import ErrorBoundary from '@/components/ErrorBoundary';

const geistSans = Geist({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  variable: '--font-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: '5in1 Hotel Agent | Grounded Hospitality Verification',
  description:
    'Contrast unassisted Qwen3 8B against five neurosymbolic protection layers: Graph RAG, ToolGate SQLite, Dual Agent Judges, Regex Guardrails, and Agent Steering.',
  openGraph: {
    title: '5in1 Hotel Agent',
    description:
      'Neurosymbolic hallucination mitigation workbench for Qwen3 8B on the Kaggle Hotel Booking dataset.',
    type: 'website',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
