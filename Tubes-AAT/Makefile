.PHONY: help up down build rebuild logs logs-auth logs-dept logs-media logs-gateway clean health

help:
	@echo "Laporku Microservices"
	@echo ""
	@echo "Docker:"
	@echo "  make up        Start all services"
	@echo "  make down      Stop all services"
	@echo "  make build     Build Docker images"
	@echo "  make rebuild   Rebuild and restart"
	@echo "  make logs      View all logs"
	@echo "  make clean     Clean containers and volumes"
	@echo "  make health    Check health and show URLs"
	@echo ""
	@echo "Database:"
	@echo "  make generate  Generate schema for all services"
	@echo "  make migrate   Migrate DB for all services"
	@echo "  make push      Push schema for all services"
	@echo "  make db-seed   Seed all databases"

DB_URL := DATABASE_URL="postgresql://REDACTED@localhost:5433/auth_db"
DEPT_DB_URL := DATABASE_URL="postgresql://REDACTED@localhost:5434/dept_db"
MEDIA_DB_URL := DATABASE_URL="postgresql://REDACTED@localhost:5435/media_db"
REPORT_DB_URL := DATABASE_URL="postgresql://REDACTED@localhost:5436/report_db"

setup: local-install generate migrate db-seed

up:
	docker compose up -d
	@echo ""
	@echo "All services started. Access via Kong Gateway: http://localhost:8000"

down:
	docker compose down

restart:
	docker compose restart

build:
	docker compose build

rebuild:
	docker compose down && docker compose build --no-cache && docker compose up -d

logs:
	docker compose logs -f

logs-auth:
	docker compose logs -f auth-service

logs-dept:
	docker compose logs -f department-service

logs-media:
	docker compose logs -f media-service

logs-gateway:
	docker compose logs -f api-gateway

logs-frontend:
	docker compose logs -f frontend

status:
	docker compose ps

local-install:
	cd services/auth-service && bun install
	cd services/department-service && bun install
	cd services/media-service && bun install
	cd services/report-service && bun install
	cd frontend && bun install

openapi:
	cd frontend && bun run update-api:all


generate:
	cd services/auth-service && $(DB_URL) bun run db:generate
	cd services/department-service && $(DEPT_DB_URL) bun run db:generate
	cd services/media-service && $(MEDIA_DB_URL) bun run db:generate
	cd services/report-service && $(REPORT_DB_URL) bun run db:generate

migrate:
	cd services/auth-service && $(DB_URL) bun run db:migrate
	cd services/department-service && $(DEPT_DB_URL) bun run db:migrate
	cd services/media-service && $(MEDIA_DB_URL) bun run db:migrate
	cd services/report-service && $(REPORT_DB_URL) bun run db:migrate

push:
	cd services/auth-service && $(DB_URL) bunx drizzle-kit push --force
	cd services/department-service && $(DEPT_DB_URL) bunx drizzle-kit push --force
	cd services/media-service && $(MEDIA_DB_URL) bunx drizzle-kit push --force
	cd services/report-service && $(REPORT_DB_URL) bunx drizzle-kit push --force

db-seed:
	cd services/auth-service && $(DB_URL) bun run db:seed
	cd services/department-service && $(DEPT_DB_URL) bun run db:seed
	cd services/media-service && $(MEDIA_DB_URL) bun run db:seed
	cd services/report-service && $(REPORT_DB_URL) bun run db:seed

db-reset:
	cd services/auth-service && $(DB_URL) bunx drizzle-kit push --force && $(DB_URL) bun run db:seed
	cd services/department-service && $(DEPT_DB_URL) bunx drizzle-kit push --force && $(DEPT_DB_URL) bun run db:seed
	cd services/media-service && $(MEDIA_DB_URL) bunx drizzle-kit push --force && $(MEDIA_DB_URL) bun run db:seed
	cd services/report-service && $(REPORT_DB_URL) bunx drizzle-kit push --force && $(REPORT_DB_URL) bun run db:seed


clean:
	docker compose down -v --remove-orphans

health:
	@echo ""
	@echo "Kong Gateway"
	@echo "  API:       http://localhost:8000"
	@echo "  Admin:     http://localhost:8001"
	@echo "  Metrics:   http://localhost:8100/metrics"
	@echo "  Konga UI:  http://localhost:1337"
	@echo ""
	@echo "Observability"
	@echo "  Grafana:    http://localhost:3000 (admin/admin)"
	@echo "  Prometheus: http://localhost:9091"
	@echo "  Jaeger:     http://localhost:16686"
	@echo "  Dozzle:     http://localhost:8888"
	@echo ""
	@echo "Health Status:"
	@curl -s http://localhost:8001/status 2>/dev/null | head -1 || echo "  Kong: Not running"
