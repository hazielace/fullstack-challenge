import type { QRResponse } from '../services/api';

interface Props {
  result: QRResponse;
}

function MatrixTable({ matrix, label, colorClass }: { matrix: number[][], label: string, colorClass: string }) {
  const rows = matrix.length;
  const cols = matrix[0]?.length ?? 0;
  return (
    <div>
      <div className="section-title">
        <span className={`dot ${colorClass}`} />
        <h2>Matriz <strong>{label}</strong>
          <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 8 }}>
            {rows}×{cols}
          </span>
        </h2>
      </div>
      <div className="matrix-wrap">
        <table className="matrix-table">
          <thead>
            <tr>
              <td></td>
              {Array.from({ length: cols }, (_, j) => (
                <td key={j}>c{j + 1}</td>
              ))}
            </tr>
          </thead>
          <tbody>
            {matrix.map((row, i) => (
              <tr key={i}>
                <td style={{ color: 'var(--text-muted)' }}>r{i + 1}</td>
                {row.map((val, j) => (
                  <td key={j} style={{ color: val === 0 ? 'var(--text-muted)' : 'var(--text-primary)' }}>
                    {Number.isInteger(val) ? val : val.toFixed(6)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default function Results({ result }: Props) {
  const { Q, R, stats } = result;

  const hasStatsError = stats && typeof stats.error === 'string';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 28 }}>

      {/* Q Matrix */}
      <div className="card">
        <MatrixTable matrix={Q} label="Q" colorClass="dot-q" />
        <p style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Matriz ortogonal — sus columnas forman una base ortonormal
        </p>
      </div>

      {/* R Matrix */}
      <div className="card">
        <MatrixTable matrix={R} label="R" colorClass="dot-r" />
        <p style={{ marginTop: 10, fontSize: '0.75rem', color: 'var(--text-muted)' }}>
          Matriz triangular superior
        </p>
      </div>

      {/* Statistics */}
      <div className="card">
        <div className="section-title">
          <span className="dot dot-accent" />
          <h2>Estadísticas <span style={{ fontSize: '0.75rem', fontWeight: 400, color: 'var(--text-muted)', marginLeft: 6 }}>calculadas por Node.js API</span></h2>
        </div>

        {hasStatsError ? (
          <div className="alert alert-error">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {stats.error}
          </div>
        ) : (
          <>
            <div className="stats-grid">
              <div className="stat-card highlight">
                <div className="stat-label">Máximo</div>
                <div className="stat-value">{typeof stats.max === 'number' ? stats.max.toFixed(4) : '—'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Mínimo</div>
                <div className="stat-value">{typeof stats.min === 'number' ? stats.min.toFixed(4) : '—'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Promedio</div>
                <div className="stat-value">{typeof stats.average === 'number' ? stats.average.toFixed(4) : '—'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Suma</div>
                <div className="stat-value">{typeof stats.sum === 'number' ? stats.sum.toFixed(4) : '—'}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">¿Diagonal?</div>
                <div className="stat-value" style={{ fontSize: '0.9rem', paddingTop: 4 }}>
                  <span className={`badge ${stats.isDiagonal ? 'badge-true' : 'badge-false'}`}>
                    {stats.isDiagonal ? '✓ Sí' : '✗ No'}
                  </span>
                </div>
              </div>
              {stats.isDiagonalQ !== undefined && (
                <div className="stat-card">
                  <div className="stat-label">Q diagonal</div>
                  <div className="stat-value" style={{ fontSize: '0.9rem', paddingTop: 4 }}>
                    <span className={`badge ${stats.isDiagonalQ ? 'badge-true' : 'badge-false'}`}>
                      {stats.isDiagonalQ ? '✓ Sí' : '✗ No'}
                    </span>
                  </div>
                </div>
              )}
              {stats.isDiagonalR !== undefined && (
                <div className="stat-card">
                  <div className="stat-label">R diagonal</div>
                  <div className="stat-value" style={{ fontSize: '0.9rem', paddingTop: 4 }}>
                    <span className={`badge ${stats.isDiagonalR ? 'badge-true' : 'badge-false'}`}>
                      {stats.isDiagonalR ? '✓ Sí' : '✗ No'}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
