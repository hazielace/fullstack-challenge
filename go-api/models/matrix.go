package models

type MatrixRequest struct {
	Matrix [][]float64 `json:"matrix" validate:"required"`
}

type QRResult struct {
	Q [][]float64 `json:"Q"`
	R [][]float64 `json:"R"`
}

type QRResponse struct {
	Q     [][]float64 `json:"Q"`
	R     [][]float64 `json:"R"`
	Stats interface{} `json:"stats,omitempty"`
}
