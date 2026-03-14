# Fullstack Challenge — Factorización QR + Estadísticas

Dos microservicios REST + frontend:

- **Go API (Fiber)** — factorización QR y comunicación con Node API
- **Node.js API (Express)** — estadísticas sobre matrices Q y R
- **Frontend (React + Vite)** — interfaz web con login y visualización

---

## Arquitectura

```
Frontend (React/Vite) :5173
    │
    ├─ POST /auth/login
    ├─ POST /api/matrix/qr  (JWT)
    ▼
Go API (Fiber) :3000
    │
    ├─ Factorización QR (Gram-Schmidt)
    ├─ POST /api/stats  (JWT)
    ▼
Node.js API (Express) :4000
    └─ max, min, average, sum, isDiagonal
```

---

## Cómo ejecutar

### Requisitos

- Docker + Docker Compose **o** Go 1.22+, Node.js 18+ y npm

### Con Docker

```bash
docker-compose up --build
```

### Sin Docker (local)

Tres terminales:

```bash
# Go API
cd go-api
go run main.go

# Node API
cd node-api
npm install && npm run dev

# Frontend
cd frontend
npm install && npm run dev
```

| Servicio  | URL                    |
|-----------|------------------------|
| Frontend  | http://localhost:5173   |
| Go API    | http://localhost:3000   |
| Node API  | http://localhost:4000   |

---

## Autenticación JWT

Ambas APIs usan JWT con firma HS256 y validez de 24h.

**Credenciales por defecto:** `admin` / `password123`

### Login

```
POST /auth/login
{ "username": "admin", "password": "password123" }
→ { "token": "eyJ...", "message": "Login exitoso." }
```

### Endpoints protegidos

| Endpoint              | Protección  |
|----------------------|-------------|
| `POST /api/matrix/qr` | JWT        |
| `POST /api/stats`     | JWT        |
| `GET /health`          | Público    |
| `POST /auth/login`    | Público    |

---

## Endpoints

### `POST /api/matrix/qr` (Go API, JWT)

```json
{
  "matrix": [[1, 2, 3], [4, 5, 6], [7, 8, 9]]
}
```

Respuesta: `{ "Q": [...], "R": [...], "stats": { max, min, average, sum, isDiagonal } }`

### `POST /api/stats` (Node API, JWT)

```json
{
  "Q": [[1, 0], [0, 1]],
  "R": [[5, 2], [0, 3]]
}
```

Respuesta: `{ max, min, average, sum, isDiagonalQ, isDiagonalR, isDiagonal }`

---

## Testing

### Go

```bash
cd go-api && go test ./... -v
```

Tests: auth, matrix controller, middleware JWT, servicio QR.

### Node.js

```bash
cd node-api && npm test
```

Tests: auth, stats endpoint, servicio de estadísticas, validador.

---

## Variables de entorno

| Variable        | Default                      | Descripción                |
|----------------|------------------------------|----------------------------|
| `PORT`          | `3000` / `4000`              | Puerto de escucha          |
| `NODE_API_URL`  | `http://localhost:4000`      | URL de la Node API (Go)    |
| `JWT_SECRET`    | `supersecret_change_in_prod` | Secreto JWT                |
| `AUTH_USER`     | `admin`                      | Usuario para login         |
| `AUTH_PASSWORD` | `password123`                | Password para login        |
| `VITE_API_URL`  | *(vacío, usa proxy)*         | URL base API (frontend)    |

---

## Tecnologías

| Componente | Stack                        |
|-----------|-------------------------------|
| Go API    | Go 1.22, Fiber v2, golang-jwt |
| Node API  | Node 20, Express 4, Jest     |
| Frontend  | React 19, Vite 8, TypeScript |
| Infra     | Docker, Docker Compose        |
