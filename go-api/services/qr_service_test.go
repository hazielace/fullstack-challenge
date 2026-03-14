package services

import (
	"math"
	"testing"
)

func roundTo(v float64, places int) float64 {
	ratio := math.Pow(10, float64(places))
	return math.Round(v*ratio) / ratio
}

func TestQRDecompose_ValidMatrix(t *testing.T) {
	matrix := [][]float64{
		{1, 2},
		{3, 4},
		{5, 6},
	}

	Q, R, err := QRDecompose(matrix)
	if err != nil {
		t.Fatalf("No se esperaba error, pero se obtuvo: %v", err)
	}

	if len(Q) != 3 || len(Q[0]) != 2 {
		t.Fatalf("Dimensiones de Q incorrectas: se esperaba 3×2, se obtuvo %d×%d", len(Q), len(Q[0]))
	}

	if len(R) != 2 || len(R[0]) != 2 {
		t.Fatalf("Dimensiones de R incorrectas: se esperaba 2×2, se obtuvo %d×%d", len(R), len(R[0]))
	}

	if math.Abs(R[1][0]) > 1e-6 {
		t.Errorf("R no es triangular superior: R[1][0] = %v", R[1][0])
	}

	m, n := len(Q), len(Q[0])
	for i := 0; i < n; i++ {
		for j := 0; j < n; j++ {
			dot := 0.0
			for k := 0; k < m; k++ {
				dot += Q[k][i] * Q[k][j]
			}
			expected := 0.0
			if i == j {
				expected = 1.0
			}
			if math.Abs(dot-expected) > 1e-5 {
				t.Errorf("Q^T·Q[%d][%d] = %.8f, se esperaba %.1f", i, j, dot, expected)
			}
		}
	}

	for i := 0; i < n; i++ {
		if R[i][i] < 0 {
			t.Errorf("Diagonal de R es negativa en R[%d][%d] = %v", i, i, R[i][i])
		}
	}
}

func TestQRDecompose_IdentityMatrix(t *testing.T) {
	matrix := [][]float64{
		{1, 0, 0},
		{0, 1, 0},
		{0, 0, 1},
	}

	Q, R, err := QRDecompose(matrix)
	if err != nil {
		t.Fatalf("No se esperaba error: %v", err)
	}

	for i := 0; i < 3; i++ {
		for j := 0; j < 3; j++ {
			expected := 0.0
			if i == j {
				expected = 1.0
			}
			if math.Abs(Q[i][j]-expected) > 1e-6 {
				t.Errorf("Q[%d][%d] = %v, se esperaba %v", i, j, Q[i][j], expected)
			}
			if math.Abs(R[i][j]-expected) > 1e-6 {
				t.Errorf("R[%d][%d] = %v, se esperaba %v", i, j, R[i][j], expected)
			}
		}
	}
}

func TestQRDecompose_EmptyMatrix(t *testing.T) {
	_, _, err := QRDecompose([][]float64{})
	if err == nil {
		t.Fatal("Se esperaba error para matriz vacía")
	}
}

func TestQRDecompose_EmptyRow(t *testing.T) {
	_, _, err := QRDecompose([][]float64{{}})
	if err == nil {
		t.Fatal("Se esperaba error para fila vacía")
	}
}

func TestQRDecompose_NonRectangularMatrix(t *testing.T) {
	matrix := [][]float64{
		{1, 2, 3},
		{4, 5},
	}
	_, _, err := QRDecompose(matrix)
	if err == nil {
		t.Fatal("Se esperaba error para matriz no rectangular")
	}
}

func TestQRDecompose_MoreColumnsThanRows(t *testing.T) {
	matrix := [][]float64{
		{1, 2, 3},
	}
	_, _, err := QRDecompose(matrix)
	if err == nil {
		t.Fatal("Se esperaba error para matriz con m<n")
	}
}

func TestQRDecompose_LinearlyDependentColumns(t *testing.T) {
	matrix := [][]float64{
		{1, 2, 2},
		{3, 4, 4},
		{5, 6, 6},
	}
	_, _, err := QRDecompose(matrix)
	if err == nil {
		t.Fatal("Se esperaba error para columnas linealmente dependientes")
	}
}
