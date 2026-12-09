import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="page-shell" style={{ minHeight: '80vh', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'flex-start' }}>
      <p className="caption-2 mono" style={{ color: 'var(--text-muted)', marginBottom: 8 }}>
        404
      </p>
      <h1 className="heading-3" style={{ marginBottom: 12 }}>
        Page not found
      </h1>
      <p className="body-6" style={{ color: 'var(--text-secondary)', maxWidth: 480, marginBottom: 24 }}>
        The route you requested does not exist in this workbench. Return to the main console to run audits or inspect benchmark results.
      </p>
      <Link href="/" className="btn-primary" style={{ textDecoration: 'none' }}>
        Return to console
      </Link>
    </main>
  );
}
