import { useState } from 'react';
import MatrixForm from '../components/MatrixForm';
import Results from '../components/Results';
import type { QRResponse } from '../services/api';

interface Props {
  onLogout: () => void;
}

export default function Dashboard({ onLogout }: Props) {
  const [result, setResult]   = useState<QRResponse | null>(null);
  const [error, setError]     = useState<string | null>(null);

  function handleResult(r: QRResponse) {
    setError(null);
    setResult(r);
    // Scroll to results
    setTimeout(() => document.getElementById('results')?.scrollIntoView({ behavior: 'smooth' }), 100);
  }

  function handleReset() {
    setResult(null);
    setError(null);
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '24px 16px' }}>

      {/* Top Bar */}
      <header style={{
        maxWidth: 900, margin: '0 auto 32px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        paddingBottom: 20, borderBottom: '1px solid var(--border)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'rgba(59,130,246,0.12)',
            border: '1px solid rgba(59,130,246,0.3)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/>
              <rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/>
            </svg>
          </div>
          <div>
            <h1 style={{ fontSize: '1.1rem', lineHeight: 1.2 }}>QR Factorization</h1>
            <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Go API · Node.js Stats</p>
          </div>
        </div>
        <button className="btn btn-secondary" onClick={onLogout} style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          Cerrar sesión
        </button>
      </header>

      <main style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 32 }}>

        {/* Input Card */}
        <div className="card">
          <div style={{ marginBottom: 24 }}>
            <h2 style={{ fontSize: '1rem', marginBottom: 4 }}>Ingresar matriz</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Ingresa una matriz con <strong>m ≥ n</strong> y columnas linealmente independientes.
            </p>
          </div>
          <MatrixForm onResult={handleResult} onError={msg => { setError(msg); setResult(null); }} />
          {error && (
            <div className="alert alert-error" style={{ marginTop: 16 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}
        </div>

        {/* Results */}
        {result && (
          <div id="results">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h2 style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: 'var(--success)' }}>✓</span> Resultado
              </h2>
              <button className="btn btn-secondary" onClick={handleReset} style={{ fontSize: '0.8rem', padding: '7px 14px' }}>
                Nueva matriz
              </button>
            </div>
            <Results result={result} />
          </div>
        )}
      </main>
    </div>
  );
}
