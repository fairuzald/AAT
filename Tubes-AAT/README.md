# Laporku - Aplikasi Pelaporan Warga

Microservices-based citizen reporting application built with **Kong API Gateway**, **Hono**, **Drizzle ORM**, and **Docker**.

## Architecture

```
                                    ┌─────────────────┐
                                    │     Client      │
                                    │  (Web/Mobile)   │
                                    └────────┬────────┘
                                             │
                                    ┌────────▼────────┐
                                    │  Kong Gateway   │ :8000
                                    │   (API Gateway) │
                                    └────────┬────────┘
                                             │
        ┌──────────────┬──────────────┬─────┼─────┬──────────────┬──────────────┐
        │              │              │     │     │              │              │
        ▼              ▼              ▼     ▼     ▼              ▼              ▼
   ┌─────────┐   ┌──────────┐   ┌────────┐ │ ┌────────┐   ┌─────────┐   ┌─────────┐
   │  Auth   │   │   Dept   │   │ Media  │ │ │ Report │   │  Notif  │   │Frontend │
   │ Service │   │ Service  │   │Service │ │ │Service │   │ Service │   │  (Vite) │
   └────┬────┘   └────┬─────┘   └───┬────┘ │ └───┬────┘   └────┬────┘   └─────────┘
        │             │             │      │     │              │
        ▼             ▼             ▼      ▼     ▼              ▼
   ┌─────────┐   ┌─────────┐   ┌──────┐ ┌──┐ ┌──────┐   ┌──────────┐
   │Postgres │   │Postgres │   │Postgr│ │M │ │Postgr│   │ Postgres │
   │  Auth   │   │  Dept   │   │ Media│ │i │ │Report│   │  Notif   │
   └─────────┘   └─────────┘   └──────┘ │n │ └──────┘   └──────────┘
        │             │             │    │i │     │              │
        └─────────────┼─────────────┼────┤O ├─────┼──────────────┘
                      │             │    └──┘     │
                      ├─────────────┼─────────────┤
                      ▼             ▼             ▼
                 ┌─────────┐   ┌──────────┐  ┌──────────┐
                 │  Redis  │   │ RabbitMQ │  │  Jaeger  │
                 └─────────┘   └──────────┘  └──────────┘
```

## Kong API Gateway Features

| Feature            | Description                              |
| ------------------ | ---------------------------------------- |
| Rate Limiting      | 100 req/min global, 30 req/min for auth  |
| CORS               | Centralized cross-origin handling        |
| Request ID         | UUID correlation for distributed tracing |
| Security Headers   | X-Frame-Options, X-XSS-Protection, etc.  |
| Request Size Limit | 10MB default, 50MB for media             |
| Bot Detection      | Blocks malicious scrapers                |
| Prometheus Metrics | Full metrics on :8100                    |
| OpenTelemetry      | Traces sent to Jaeger                    |

## Access Points

### API Routes (via Kong :8000)

| Route                   | Description                  |
| ----------------------- | ---------------------------- |
| `/api/auth/*`           | Authentication endpoints     |
| `/api/users/*`          | User management              |
| `/api/departments/*`    | Department management        |
| `/api/categories/*`     | Category management          |
| `/api/media/*`          | Media upload/management      |
| `/api/reports/*`        | Citizen reports management   |
| `/api/notifications/*`  | Notifications & WebSocket    |
| `/laporku-media/*`      | MinIO file access            |

## 🖥️ Frontend Integration

The frontend is built with **Vite + React + TypeScript** and uses a generated TypeScript SDK to communicate with the services.



```bash
# From the root directory
make openapi
```

This command will:

1. Fetch latest OpenAPI specs from `localhost:8000`.
2. Generate TypeScript clients in `frontend/sdk/`.
3. Apply a custom client template with JWT interceptors.

### Documentation

| URL                                   | Description                |
| ------------------------------------- | -------------------------- |
| http://localhost:8000/auth/docs       | Auth Service Swagger       |
| http://localhost:8000/department/docs | Department Service Swagger |
| http://localhost:8000/media/docs      | Media Service Swagger      |
| http://localhost:8000/report/docs     | Report Service Swagger     |
| http://localhost:8000/notifications/docs | Notification Service Swagger |

### Management & Observability

| URL                    | Description           | Credentials             |
| ---------------------- | --------------------- | ----------------------- |
| http://localhost:8000  | Kong API Gateway      | -                       |
| http://localhost:1337  | Konga (Kong Admin UI) | Create on first run     |
| http://localhost:3000  | Grafana Dashboard     | admin / admin           |
| http://localhost:9091  | Prometheus Metrics    | -                       |
| http://localhost:16686 | Jaeger Tracing        | -                       |
| http://localhost:9001  | MinIO Console         | minioadmin / minioadmin |
| http://localhost:15672 | RabbitMQ Management   | guest / guest           |

### Internal Services (not publicly accessible)

| Service                 | Internal Port | Description                  |
| ----------------------- | ------------- | ---------------------------- |
| auth-service            | 3001          | Authentication & users       |
| department-service      | 3002          | Departments & categories     |
| media-service           | 3003          | File uploads                 |
| report-service          | 3004          | Citizen reports management   |
| notification-service    | 3005          | Notifications & WebSocket    |
| postgres-auth           | 5433          | Auth database                |
| postgres-dept           | 5434          | Department database          |
| postgres-media          | 5435          | Media database               |
| postgres-report         | 5436          | Report database              |
| postgres-notification   | 5437          | Notification database        |
| redis                   | 6379          | Cache                        |
| minio                   | 9000          | Object storage               |
| rabbitmq                | 5672          | Message queue                |

## Quick Start

### Prerequisites

- Docker & Docker Compose
- Bun 1.0+ (for local development)
- Make (optional)

### 1. Setup Environment

```bash
# Copy environment files
cp services/auth-service/.env.example services/auth-service/.env
cp services/department-service/.env.example services/department-service/.env
cp services/media-service/.env.example services/media-service/.env
```

### 2. Start Services

```bash
make up
```

### 3. Check Status

```bash
make health
```

## Makefile Commands

```bash
make up          # Start all services
make down        # Stop all services
make build       # Build Docker images
make rebuild     # Rebuild and restart
make logs        # View all logs
make health      # Show access URLs and status
make clean       # Remove containers and volumes
make status      # Check service status

# Database
make generate    # Generate Drizzle schemas
make migrate     # Run migrations
make push        # Push schema to databases
make db-seed     # Seed databases
make db-reset    # Reset and seed all databases

# Development
make local-install # Install dependencies for all services
make openapi     # Update frontend SDK from OpenAPI specs
```

## API Endpoints

### Authentication

| Method | Endpoint                    | Description            |
| ------ | --------------------------- | ---------------------- |
| POST   | `/api/auth/register`        | Register new user      |
| POST   | `/api/auth/login`           | Login                  |
| POST   | `/api/auth/logout`          | Logout                 |
| POST   | `/api/auth/refresh-token`   | Refresh access token   |
| POST   | `/api/auth/verify-email`    | Verify email           |
| POST   | `/api/auth/forgot-password` | Request password reset |
| POST   | `/api/auth/reset-password`  | Reset password         |

### Users

| Method | Endpoint                 | Description            |
| ------ | ------------------------ | ---------------------- |
| GET    | `/api/users/me`          | Get current user       |
| PUT    | `/api/users/me`          | Update profile         |
| PUT    | `/api/users/me/password` | Change password        |
| DELETE | `/api/users/me`          | Delete account         |
| GET    | `/api/users`             | List all users (admin) |
| POST   | `/api/users`             | Create user (admin)    |

### Departments

| Method | Endpoint               | Description       |
| ------ | ---------------------- | ----------------- |
| GET    | `/api/departments`     | List departments  |
| POST   | `/api/departments`     | Create department |
| GET    | `/api/departments/:id` | Get department    |
| PUT    | `/api/departments/:id` | Update department |
| DELETE | `/api/departments/:id` | Delete department |

### Categories

| Method | Endpoint              | Description     |
| ------ | --------------------- | --------------- |
| GET    | `/api/categories`     | List categories |
| POST   | `/api/categories`     | Create category |
| GET    | `/api/categories/:id` | Get category    |
| PUT    | `/api/categories/:id` | Update category |
| DELETE | `/api/categories/:id` | Delete category |

### Media

| Method | Endpoint            | Description   |
| ------ | ------------------- | ------------- |
| POST   | `/api/media/upload` | Upload file   |
| GET    | `/api/media/:id`    | Get file info |
| DELETE | `/api/media/:id`    | Delete file   |

### Reports

| Method | Endpoint              | Description              |
| ------ | --------------------- | ------------------------ |
| GET    | `/api/reports`        | List all reports         |
| POST   | `/api/reports`        | Create new report        |
| GET    | `/api/reports/:id`    | Get report details       |
| PUT    | `/api/reports/:id`    | Update report            |
| DELETE | `/api/reports/:id`    | Delete report            |
| PATCH  | `/api/reports/:id/status` | Update report status |

### Notifications

| Method | Endpoint                   | Description                |
| ------ | -------------------------- | -------------------------- |
| GET    | `/api/notifications`       | List user notifications    |
| GET    | `/api/notifications/:id`   | Get notification details   |
| PATCH  | `/api/notifications/:id/read` | Mark notification as read |
| DELETE | `/api/notifications/:id`   | Delete notification        |
| WS     | `/api/notifications/ws`    | WebSocket connection       |

## Project Structure

```
.
├── docker-compose.yml
├── Makefile
├── infrastructure/
│   ├── docker/
│   │   ├── api-gateway/        # Kong configuration
│   │   ├── auth-service/       # Auth service infra
│   │   ├── department-service/ # Department service infra
│   │   ├── media-service/      # Media service infra
│   │   ├── report-service/     # Report service infra
│   │   ├── notification-service/ # Notification service infra
│   │   ├── observability/      # Prometheus, Grafana, Jaeger
│   │   ├── redis/
│   │   └── rabbitmq/
│   └── k8s/                    # Kubernetes manifests
├── services/
│   ├── auth-service/
│   ├── department-service/
│   ├── media-service/
│   ├── report-service/
│   └── notification-service/
└── frontend/
    └── src/                    # Vite + React frontend
```

## Security

- JWT Authentication with access & refresh tokens
- Password hashing with bcrypt (12 rounds)
- Rate limiting at Kong gateway level (100 req/min global, 30 req/min for auth)
- CORS handled by Kong
- Security headers (X-Frame-Options, X-XSS-Protection, etc.)
- Token blacklisting for logout
- Profile caching with Redis
- Request size limiting (10MB default, 50MB for media)
- Bot detection and blocking

## Tech Stack

| Component     | Technology           |
| ------------- | -------------------- |
| API Gateway   | Kong 3.5             |
| Backend       | Hono + Bun           |
| ORM           | Drizzle              |
| Database      | PostgreSQL 15        |
| Cache         | Redis                |
| Storage       | MinIO                |
| Message Queue | RabbitMQ             |
| Tracing       | Jaeger + OpenTelemetry |
| Metrics       | Prometheus + Grafana |
| Logs          | Dozzle               |
| Frontend      | Vite + React + TypeScript |
| WebSocket     | ws (Node.js)         |

## License

MIT

## Team

IF4031 - Arsitektur Aplikasi Terdistribusi
