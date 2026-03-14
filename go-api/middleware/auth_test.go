package middleware

import (
	"net/http"
	"net/http/httptest"
	"os"
	"testing"
	"time"

	"github.com/gofiber/fiber/v2"
	"github.com/golang-jwt/jwt/v5"
)

func buildTestApp() *fiber.App {
	app := fiber.New()
	app.Get("/protected", JWTProtect, func(c *fiber.Ctx) error {
		return c.SendString("ok")
	})
	return app
}

func generateToken(secret string, expOffset time.Duration) string {
	claims := jwt.MapClaims{
		"sub": "testuser",
		"exp": time.Now().Add(expOffset).Unix(),
	}
	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	signed, _ := token.SignedString([]byte(secret))
	return signed
}

func TestJWT_ValidToken(t *testing.T) {
	os.Setenv("JWT_SECRET", "test-secret")
	defer os.Unsetenv("JWT_SECRET")

	app := buildTestApp()
	token := generateToken("test-secret", 1*time.Hour)

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusOK {
		t.Errorf("Se esperaba 200, se obtuvo %d", resp.StatusCode)
	}
}

func TestJWT_MissingHeader(t *testing.T) {
	app := buildTestApp()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestJWT_InvalidFormat(t *testing.T) {
	app := buildTestApp()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "InvalidFormat")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestJWT_ExpiredToken(t *testing.T) {
	os.Setenv("JWT_SECRET", "test-secret")
	defer os.Unsetenv("JWT_SECRET")

	app := buildTestApp()
	token := generateToken("test-secret", -1*time.Second)

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestJWT_WrongSecret(t *testing.T) {
	os.Setenv("JWT_SECRET", "correct-secret")
	defer os.Unsetenv("JWT_SECRET")

	app := buildTestApp()
	token := generateToken("wrong-secret", 1*time.Hour)

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer "+token)
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}

func TestJWT_MalformedToken(t *testing.T) {
	app := buildTestApp()

	req := httptest.NewRequest(http.MethodGet, "/protected", nil)
	req.Header.Set("Authorization", "Bearer not.a.jwt")
	resp, _ := app.Test(req)

	if resp.StatusCode != http.StatusUnauthorized {
		t.Errorf("Se esperaba 401, se obtuvo %d", resp.StatusCode)
	}
}
