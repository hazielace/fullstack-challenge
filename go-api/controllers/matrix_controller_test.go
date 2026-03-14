package controllers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"go-api/middleware"
	"go-api/models"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

func buildMatrixTestApp(statsServerURL string) *fiber.App {
	if statsServerURL != "" {
		os.Setenv("NODE_API_URL", statsServerURL)
	}
	app := fiber.New()
	app.Post("/api/matrix/qr", middleware.JWTProtect, QRHandler)
	return app
}

func makeValidToken(t *testing.T) string {
	t.Helper()
	secret := "test-secret"
	os.Setenv("JWT_SECRET", secret)
	claims := jwt.MapClaims{
		"sub": "testuser",
		"exp": time.Now().Add(1 * time.Hour).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signed, err := token.SignedString([]byte(secret))
	if err != nil {
		t.Fatalf("Error al generar token de prueba: %v", err)
	}
	return signed
}

func TestQRHandler_NoToken(t *testing.T) {
	app := buildMatrixTestApp("")

	body, _ := json.Marshal(map[string]interface{}{
		"matrix": [][]float64{{1, 2}, {3, 4}, {5, 6}},
	})
	req := httptest.NewRequest(http.MethodPost, "/api/matrix/qr", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
	os.Unsetenv("JWT_SECRET")
}

func TestQRHandler_EmptyMatrix(t *testing.T) {
	token := makeValidToken(t)
	defer os.Unsetenv("JWT_SECRET")

	app := buildMatrixTestApp("")

	body, _ := json.Marshal(map[string]interface{}{"matrix": [][]float64{}})
	req := httptest.NewRequest(http.MethodPost, "/api/matrix/qr", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("Se esperaba 400, se obtuvo %d", resp.StatusCode)
	}
}

func TestQRHandler_InvalidMatrix(t *testing.T) {
	token := makeValidToken(t)
	defer os.Unsetenv("JWT_SECRET")

	app := buildMatrixTestApp("")

	body, _ := json.Marshal(map[string]interface{}{
		"matrix": [][]float64{{1, 2, 2}, {3, 4, 4}, {5, 6, 6}},
	})
	req := httptest.NewRequest(http.MethodPost, "/api/matrix/qr", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnprocessableEntity {
		t.Errorf("Se esperaba 422, se obtuvo %d", resp.StatusCode)
	}
}

func TestQRHandler_ValidMatrix_WithStatsServer(t *testing.T) {
	fakeStats := map[string]interface{}{
		"max":        6.0,
		"min":        1.0,
		"average":    3.5,
		"sum":        21.0,
		"isDiagonal": false,
	}
	statsServer := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		json.NewEncoder(w).Encode(fakeStats)
	}))
	defer statsServer.Close()

	token := makeValidToken(t)
	defer os.Unsetenv("JWT_SECRET")

	app := buildMatrixTestApp(statsServer.URL)
	defer os.Unsetenv("NODE_API_URL")

	body, _ := json.Marshal(map[string]interface{}{
		"matrix": [][]float64{{1, 2}, {3, 4}, {5, 6}},
	})
	req := httptest.NewRequest(http.MethodPost, "/api/matrix/qr", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("Se esperaba 200, se obtuvo %d", resp.StatusCode)
	}

	var result models.QRResponse
	json.NewDecoder(resp.Body).Decode(&result)

	if len(result.Q) == 0 || len(result.R) == 0 {
		t.Error("Se esperaban matrices Q y R en la respuesta, pero estaban vacías")
	}
}
