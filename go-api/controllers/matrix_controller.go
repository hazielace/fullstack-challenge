package controllers

import (
	"go-api/models"
	"go-api/services"
	"strings"

	"github.com/gofiber/fiber/v2"
)

func QRHandler(c *fiber.Ctx) error {
	var req models.MatrixRequest
	if err := c.BodyParser(&req); err != nil {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "El cuerpo de la solicitud no es válido. Se esperaba JSON con campo 'matrix'.",
		})
	}

	if len(req.Matrix) == 0 {
		return c.Status(fiber.StatusBadRequest).JSON(fiber.Map{
			"error": "La matriz no puede estar vacía.",
		})
	}

	Q, R, err := services.QRDecompose(req.Matrix)
	if err != nil {
		return c.Status(fiber.StatusUnprocessableEntity).JSON(fiber.Map{
			"error": err.Error(),
		})
	}

	jwtToken := ""
	authHeader := c.Get("Authorization")
	if parts := strings.SplitN(authHeader, " ", 2); len(parts) == 2 {
		jwtToken = parts[1]
	}

	stats, err := services.SendToStatsAPI(Q, R, jwtToken)
	if err != nil {
		return c.Status(fiber.StatusOK).JSON(models.QRResponse{
			Q:     Q,
			R:     R,
			Stats: fiber.Map{"error": "No se pudo obtener estadísticas: " + err.Error()},
		})
	}

	return c.Status(fiber.StatusOK).JSON(models.QRResponse{
		Q:     Q,
		R:     R,
		Stats: stats,
	})
}
