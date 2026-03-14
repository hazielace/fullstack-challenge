function validateMatrix(matrix, name) {
  if (!Array.isArray(matrix)) {
    return { valid: false, error: `'${name}' debe ser un array.` };
  }
  if (matrix.length === 0) {
    return { valid: false, error: `'${name}' no puede estar vacío.` };
  }

  const colCount = matrix[0].length;

  for (let i = 0; i < matrix.length; i++) {
    const row = matrix[i];

    if (!Array.isArray(row)) {
      return { valid: false, error: `La fila ${i} de '${name}' debe ser un array.` };
    }
    if (row.length === 0) {
      return { valid: false, error: `La fila ${i} de '${name}' no puede estar vacía.` };
    }
    if (row.length !== colCount) {
      return {
        valid: false,
        error: `La fila ${i} de '${name}' tiene longitud diferente: se esperaban ${colCount} columnas.`,
      };
    }
    for (let j = 0; j < row.length; j++) {
      if (typeof row[j] !== 'number' || !isFinite(row[j])) {
        return {
          valid: false,
          error: `El elemento [${i}][${j}] de '${name}' debe ser un número finito.`,
        };
      }
    }
  }

  return { valid: true };
}

function validateStatsPayload(body) {
  if (!body || typeof body !== 'object') {
    return { valid: false, error: 'El cuerpo de la solicitud debe ser un objeto JSON.' };
  }

  const qValidation = validateMatrix(body.Q, 'Q');
  if (!qValidation.valid) return qValidation;

  const rValidation = validateMatrix(body.R, 'R');
  if (!rValidation.valid) return rValidation;

  return { valid: true };
}

module.exports = { validateStatsPayload };
