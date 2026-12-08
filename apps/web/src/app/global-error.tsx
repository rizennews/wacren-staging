'use client';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(ellipse 75% 55% at 50% 0%, rgba(0,38,66,0.6), transparent 70%), #0072bc',
          color: '#ffffff',
          fontFamily: 'system-ui, -apple-system, sans-serif',
          padding: '1.5rem',
          textAlign: 'center',
        }}
      >
        <div style={{ maxWidth: '34rem' }}>
          <p style={{ margin: 0, fontSize: '2.5rem', fontWeight: 600, opacity: 0.7 }}>500</p>
          <h1 style={{ margin: '0.25rem 0 0', fontSize: '2.75rem', lineHeight: 1.1, fontWeight: 700 }}>
            Something went wrong.
          </h1>
          <p style={{ margin: '0.75rem 0 0', fontSize: '1rem', opacity: 0.85 }}>
            An unexpected error occurred on wacren.net. Please try again or return to the homepage.
          </p>
          <div style={{ marginTop: '2rem', display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button
              type="button"
              onClick={reset}
              style={{
                border: 'none',
                borderRadius: '9999px',
                background: '#ffffff',
                color: '#002642',
                padding: '0.65rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Try again
            </button>
            <a
              href="/en"
              style={{
                borderRadius: '9999px',
                border: '1px solid rgba(255,255,255,0.35)',
                background: 'rgba(0,38,66,0.45)',
                color: '#ffffff',
                padding: '0.65rem 1.5rem',
                fontSize: '0.875rem',
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              Back to home
            </a>
          </div>
          {error?.digest && (
            <p style={{ marginTop: '2.5rem', fontSize: '0.75rem', opacity: 0.6, fontFamily: 'monospace' }}>
              Reference: {error.digest}
            </p>
          )}
        </div>
      </body>
    </html>
  );
}
