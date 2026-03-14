const { validateStatsPayload } = require('../validators/statsValidator');

const validQ = [[1, 0], [0, 1]];
const validR = [[2, 3], [0, 4]];

describe('validateStatsPayload', () => {
  test('retorna válido para un payload correcto', () => {
    const result = validateStatsPayload({ Q: validQ, R: validR });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  test('retorna inválido si el body es null', () => {
    const result = validateStatsPayload(null);
    expect(result.valid).toBe(false);
    expect(result.error).toBeDefined();
  });

  test('retorna inválido si falta Q', () => {
    const result = validateStatsPayload({ R: validR });
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/Q/);
  });

  test('retorna inválido si falta R', () => {
    const result = validateStatsPayload({ Q: validQ });
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/R/);
  });

  test('retorna inválido si Q no es un array', () => {
    const result = validateStatsPayload({ Q: 'noesarray', R: validR });
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/Q/);
  });

  test('retorna inválido si Q es un array vacío', () => {
    const result = validateStatsPayload({ Q: [], R: validR });
    expect(result.valid).toBe(false);
  });

  test('retorna inválido si Q tiene una fila vacía', () => {
    const result = validateStatsPayload({ Q: [[]], R: validR });
    expect(result.valid).toBe(false);
  });

  test('retorna inválido si Q tiene filas de longitud desigual', () => {
    const result = validateStatsPayload({ Q: [[1, 2], [3]], R: validR });
    expect(result.valid).toBe(false);
  });

  test('retorna inválido si Q contiene un valor no numérico', () => {
    const result = validateStatsPayload({ Q: [[1, 'a']], R: validR });
    expect(result.valid).toBe(false);
  });

  test('retorna inválido si Q contiene Infinity', () => {
    const result = validateStatsPayload({ Q: [[1, Infinity]], R: validR });
    expect(result.valid).toBe(false);
  });

  test('retorna inválido si Q contiene NaN', () => {
    const result = validateStatsPayload({ Q: [[NaN]], R: validR });
    expect(result.valid).toBe(false);
  });
});
