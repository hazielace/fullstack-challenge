package services

import (
	"bytes"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"time"
)

type StatsPayload struct {
	Q [][]float64 `json:"Q"`
	R [][]float64 `json:"R"`
}

type StatsResponse struct {
	Max        float64 `json:"max"`
	Min        float64 `json:"min"`
	Average    float64 `json:"average"`
	Sum        float64 `json:"sum"`
	IsDiagonal bool    `json:"isDiagonal"`
}

func SendToStatsAPI(Q, R [][]float64, jwtToken string) (*StatsResponse, error) {
	nodeAPIURL := os.Getenv("NODE_API_URL")
	if nodeAPIURL == "" {
		nodeAPIURL = "http://localhost:4000"
	}
	endpoint := fmt.Sprintf("%s/api/stats", nodeAPIURL)

	payload := StatsPayload{Q: Q, R: R}
	body, err := json.Marshal(payload)
	if err != nil {
		return nil, fmt.Errorf("error al serializar el payload: %w", err)
	}

	client := &http.Client{Timeout: 10 * time.Second}

	req, err := http.NewRequest(http.MethodPost, endpoint, bytes.NewBuffer(body))
	if err != nil {
		return nil, fmt.Errorf("error al crear la petición HTTP: %w", err)
	}
	req.Header.Set("Content-Type", "application/json")
	if jwtToken != "" {
		req.Header.Set("Authorization", "Bearer "+jwtToken)
	}

	resp, err := client.Do(req)
	if err != nil {
		return nil, fmt.Errorf("error al conectar con la API de estadísticas: %w", err)
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("la API de estadísticas devolvió el código: %d", resp.StatusCode)
	}

	var stats StatsResponse
	if err := json.NewDecoder(resp.Body).Decode(&stats); err != nil {
		return nil, fmt.Errorf("error al decodificar la respuesta de estadísticas: %w", err)
	}

	return &stats, nil
}
