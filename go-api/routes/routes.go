package routes

import (
	"go-api/controllers"
	"go-api/middleware"

	"github.com/gofiber/fiber/v2"
)

func SetupRoutes(app *fiber.App) {
	app.Post("/auth/login", controllers.LoginHandler)

	matrix := app.Group("/api/matrix", middleware.JWTProtect)
	matrix.Post("/qr", controllers.QRHandler)
}
