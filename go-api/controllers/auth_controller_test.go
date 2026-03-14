package controllers

import (
	"bytes"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"

	"github.com/gofiber/fiber/v2"
)

func buildAuthTestApp() *fiber.App {
	app := fiber.New()
	app.Post("/auth/login", LoginHandler)
	return app
}

func TestLogin_ValidCredentials(t *testing.T) {
	os.Setenv("AUTH_USER", "testuser")
	os.Setenv("AUTH_PASSWORD", "testpass")
	os.Setenv("JWT_SECRET", "test-secret")
	defer func() {
		os.Unsetenv("AUTH_USER")
		os.Unsetenv("AUTH_PASSWORD")
		os.Unsetenv("JWT_SECRET")
	}()

	app := buildAuthTestApp()
	body, _ := json.Marshal(map[string]string{"username": "testuser", "password": "testpass"})

	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusOK {
		t.Fatalf("Se esperaba 200, se obtuvo %d", resp.StatusCode)
	}

	var result LoginResponse
	json.NewDecoder(resp.Body).Decode(&result)

	if result.Token == "" {
		t.Error("Se esperaba un token en la respuesta, pero estaba vacío")
	}
	parts := strings.Split(result.Token, ".")
	if len(parts) != 3 {
		t.Errorf("El token no tiene el formato JWT esperado: %s", result.Token)
	}
}

func TestLogin_WrongPassword(t *testing.T) {
	os.Setenv("AUTH_USER", "testuser")
	os.Setenv("AUTH_PASSWORD", "testpass")
	defer func() {
		os.Unsetenv("AUTH_USER")
		os.Unsetenv("AUTH_PASSWORD")
	}()

	app := buildAuthTestApp()
	body, _ := json.Marshal(map[string]string{"username": "testuser", "password": "wrongpass"})

	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestLogin_WrongUsername(t *testing.T) {
	os.Setenv("AUTH_USER", "testuser")
	os.Setenv("AUTH_PASSWORD", "testpass")
	defer func() {
		os.Unsetenv("AUTH_USER")
		os.Unsetenv("AUTH_PASSWORD")
	}()

	app := buildAuthTestApp()
	body, _ := json.Marshal(map[string]string{"username": "hacker", "password": "testpass"})

	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestLogin_MissingFields(t *testing.T) {
	app := buildAuthTestApp()
	body, _ := json.Marshal(map[string]string{"username": "testuser"})

	req := httptest.NewRequest(http.MethodPost, "/auth/login", bytes.NewBuffer(body))
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("Se esperaba 400, se obtuvo %d", resp.StatusCode)
	}
}

func TestLogin_EmptyBody(t *testing.T) {
	app := buildAuthTestApp()

	req := httptest.NewRequest(http.MethodPost, "/auth/login", nil)
	req.Header.Set("Content-Type", "application/json")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusBadRequest {
		t.Errorf("Se esperaba 400, se obtuvo %d", resp.StatusCode)
	}
}
