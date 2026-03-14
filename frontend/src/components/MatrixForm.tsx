import { useState, type FormEvent } from 'react';
import { computeQR, type QRResponse } from '../services/api';

interface Props {
  onResult: (result: QRResponse) => void;
  onError: (msg: string) => void;
}

const DEFAULT_MATRIX = `[[1, 2],\n [3, 4],\n [5, 6]]`;

export default function MatrixForm({ onResult, onError }: Props) {
  const [raw, setRaw]     = useState(DEFAULT_MATRIX);
  const [rows, setRows]   = useState(3);
  const [cols, setCols]   = useState(2);
  const [mode, setMode]   = useState<'json' | 'grid'>('json');
  const [grid, setGrid]   = useState<string[][]>(
    () => Array.from({ length: 3 }, () => Array(2).fill('0'))
  );
  const [loading, setLoading] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  // ── Grid helpers ────────────────────────────────────────────
  function resizeGrid(r: number, c: number) {
    setRows(r);
    setCols(c);
    setGrid(prev =>
      Array.from({ length: r }, (_, i) =>
        Array.from({ length: c }, (_, j) => prev[i]?.[j] ?? '0')
      )
    );
  }

  function updateCell(i: number, j: number, val: string) {
    setGrid(prev => {
      const next = prev.map(row => [...row]);
      next[i][j] = val;
      return next;
    });
  }

  // ── Parse matrix from active mode ───────────────────────────
  function parseMatrix(): number[][] | null {
    setParseError(null);
    if (mode === 'json') {
      try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || !Array.isArray(parsed[0])) throw new Error('Debe ser un array 2D.');
        return parsed as number[][];
      } catch (e) {
        setParseError('JSON inválido: ' + (e as Error).message);
        return null;
      }
    } else {
      try {
        const matrix = grid.map(row => row.map(v => {
          const n = parseFloat(v);
          if (isNaN(n)) throw new Error(`Valor no numérico: "${v}"`);
          return n;
        }));
        return matrix;
      } catch (e) {
        setParseError((e as Error).message);
        return null;
      }
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const matrix = parseMatrix();
    if (!matrix) return;
    setLoading(true);
    try {
      const result = await computeQR(matrix);
      onResult(result);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { error?: string } } })?.response?.data?.error
        ?? 'Error al conectar con la API.';
      onError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

      {/* Mode selector */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button type="button" className={`btn ${mode === 'json' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setMode('json')} style={{ flex: 1 }}>
          JSON
        </button>
        <button type="button" className={`btn ${mode === 'grid' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => setMode('grid')} style={{ flex: 1 }}>
          Tabla interactiva
        </button>
      </div>

      {/* JSON input */}
      {mode === 'json' && (
        <div className="field">
          <label>Matriz (formato JSON)</label>
          <textarea
            value={raw}
            onChange={e => setRaw(e.target.value)}
            rows={7}
            placeholder='[[1,2],[3,4],[5,6]]'
          />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
            Debe ser un array 2D de números. La matriz debe tener m ≥ n (más filas que columnas).
          </span>
        </div>
      )}

      {/* Grid input */}
      {mode === 'grid' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end' }}>
            <div className="field" style={{ flex: 1 }}>
              <label>Filas</label>
              <input type="number" min={1} max={10} value={rows}
                onChange={e => resizeGrid(Number(e.target.value), cols)} />
            </div>
            <div className="field" style={{ flex: 1 }}>
              <label>Columnas</label>
              <input type="number" min={1} max={10} value={cols}
                onChange={e => resizeGrid(rows, Number(e.target.value))} />
            </div>
          </div>
          <div className="matrix-wrap">
            <table style={{ borderCollapse: 'collapse' }}>
              <tbody>
                {grid.map((row, i) => (
                  <tr key={i}>
                    {row.map((val, j) => (
                      <td key={j} style={{ padding: 4 }}>
                        <input
                          type="number"
                          step="any"
                          value={val}
                          onChange={e => updateCell(i, j, e.target.value)}
                          style={{ width: 72, textAlign: 'right' }}
                        />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {parseError && (
        <div className="alert alert-error">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          {parseError}
        </div>
      )}

      <button className="btn btn-primary" type="submit" disabled={loading}>
        {loading
          ? <><span className="spinner" /> Calculando…</>
          : <>
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>
              Calcular factorización QR
            </>
        }
      </button>
    </form>
  );
}
