const { computeStatistics, isDiagonal } = require('../services/statsService');

describe('computeStatistics', () => {
  const Q = [[1, 0], [0, 1]];
  const R = [[2, 3], [0, 4]];

  test('calcula el máximo correctamente', () => {
    const result = computeStatistics(Q, R);
    expect(result.max).toBe(4);
  });

  test('calcula el mínimo correctamente', () => {
    const result = computeStatistics(Q, R);
    expect(result.min).toBe(0);
  });

  test('calcula la suma correctamente', () => {
    const result = computeStatistics(Q, R);
    expect(result.sum).toBeCloseTo(11, 5);
  });

  test('calcula el promedio correctamente', () => {
    const result = computeStatistics(Q, R);
    expect(result.average).toBeCloseTo(11 / 8, 5);
  });

  test('isDiagonal es true para matriz identidad', () => {
    const I = [[1, 0], [0, 1]];
    const result = computeStatistics(I, I);
    expect(result.isDiagonal).toBe(true);
  });

  test('isDiagonal es false para matriz no diagonal', () => {
    const nonDiag = [[1, 2], [3, 4]];
    const result = computeStatistics(nonDiag, nonDiag);
    expect(result.isDiagonal).toBe(false);
  });

  test('isDiagonalR es false para R con elementos fuera de diagonal', () => {
    const result = computeStatistics(Q, R);
    expect(result.isDiagonalR).toBe(false);
  });
});

describe('isDiagonal', () => {
  test('retorna true para matriz diagonal', () => {
    expect(isDiagonal([[5, 0, 0], [0, 3, 0], [0, 0, 7]])).toBe(true);
  });

  test('retorna false si hay un elemento no nulo fuera de la diagonal', () => {
    expect(isDiagonal([[1, 0.1], [0, 1]])).toBe(false);
  });

  test('retorna true para matriz 1×1', () => {
    expect(isDiagonal([[42]])).toBe(true);
  });

  test('maneja tolerancia de punto flotante', () => {
    expect(isDiagonal([[1, 1e-10], [0, 1]])).toBe(true);
  });
});
