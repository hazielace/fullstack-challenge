package services

import (
	"errors"
	"fmt"
	"math"
)

func QRDecompose(matrix [][]float64) ([][]float64, [][]float64, error) {
	m := len(matrix)
	if m == 0 {
		return nil, nil, errors.New("la matriz no puede estar vacía")
	}
	n := len(matrix[0])
	if n == 0 {
		return nil, nil, errors.New("las filas de la matriz no pueden estar vacías")
	}

	for i, row := range matrix {
		if len(row) != n {
			return nil, nil, fmt.Errorf("la fila %d tiene longitud diferente: se esperaba %d", i, n)
		}
	}
	if m < n {
		return nil, nil, errors.New("la matriz debe tener al menos tantas filas como columnas (m >= n)")
	}

	cols := make([][]float64, n)
	for j := 0; j < n; j++ {
		cols[j] = make([]float64, m)
		for i := 0; i < m; i++ {
			cols[j][i] = matrix[i][j]
		}
	}

	Q := make([][]float64, n)
	R := make([][]float64, n)
	for i := range R {
		R[i] = make([]float64, n)
	}

	for j := 0; j < n; j++ {
		v := make([]float64, m)
		copy(v, cols[j])

		for i := 0; i < j; i++ {
			dot := dotProduct(Q[i], cols[j])
			R[i][j] = dot
			for k := 0; k < m; k++ {
				v[k] -= dot * Q[i][k]
			}
		}

		norm := vectorNorm(v)
		if norm < 1e-10 {
			return nil, nil, errors.New("la matriz tiene columnas linealmente dependientes (rango deficiente)")
		}

		R[j][j] = norm
		Q[j] = make([]float64, m)
		for k := 0; k < m; k++ {
			Q[j][k] = v[k] / norm
		}
	}

	Qmatrix := make([][]float64, m)
	for i := 0; i < m; i++ {
		Qmatrix[i] = make([]float64, n)
		for j := 0; j < n; j++ {
			Qmatrix[i][j] = roundFloat(Q[j][i], 8)
		}
	}

	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			R[i][j] = roundFloat(R[i][j], 8)
		}
	}

	return Qmatrix, R, nil
}

func dotProduct(a, b []float64) float64 {
	sum := 0.0
	for i := range a {
		sum += a[i] * b[i]
	}
	return sum
}

func vectorNorm(v []float64) float64 {
	return math.Sqrt(dotProduct(v, v))
}

func roundFloat(val float64, decimals int) float64 {
	ratio := math.Pow(10, float64(decimals))
	return math.Round(val*ratio) / ratio
}
