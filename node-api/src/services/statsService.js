function flattenMatrix(matrix) {
  return matrix.reduce((acc, row) => acc.concat(row), []);
}

function isDiagonal(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const epsilon = 1e-9;

  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      if (i !== j && Math.abs(matrix[i][j]) > epsilon) {
        return false;
      }
    }
  }
  return true;
}

function computeStatistics(Q, R) {
  const allValues = [...flattenMatrix(Q), ...flattenMatrix(R)];

  const max = Math.max(...allValues);
  const min = Math.min(...allValues);
  const sum = allValues.reduce((acc, val) => acc + val, 0);
  const average = sum / allValues.length;

  const isDiagonalQ = isDiagonal(Q);
  const isDiagonalR = isDiagonal(R);

  return {
    max: parseFloat(max.toFixed(8)),
    min: parseFloat(min.toFixed(8)),
    average: parseFloat(average.toFixed(8)),
    sum: parseFloat(sum.toFixed(8)),
    isDiagonalQ,
    isDiagonalR,
    isDiagonal: isDiagonalQ || isDiagonalR,
  };
}

module.exports = { computeStatistics, isDiagonal };
