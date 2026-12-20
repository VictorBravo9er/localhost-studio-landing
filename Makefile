# ==============================================================================
# LocalHost Studio — Task Automation Makefile
# ==============================================================================

.PHONY: help check lint test build \
        db-setup-dev db-reset-dev db-dump-dev db-dump-schema-dev db-dump-data-dev \
        migrate-dev migrate-status-dev types-dev \
        migrate migrate-status types \
        db-dump db-dump-schema db-dump-data \
        deploy-functions deploy-functions-status \
        dev docker-dev docker-prod

.DEFAULT_GOAL := help

help:
	@echo "LocalHost Studio Development Commands:"
	@echo "  make check                     Run linter and test suite"
	@echo "  make lint                      Run ESLint on the frontend source"
	@echo "  make test                      Run unit tests with Vitest"
	@echo "  make build                     Build Vite production bundle"
	@echo ""
	@echo "Remote Supabase Commands (Default: make <name>):"
	@echo "  make migrate-status            Display migration status on linked remote project"
	@echo "  make migrate                   Apply unapplied migrations to linked remote DB"
	@echo "  make types                     Regenerate TypeScript types from linked remote DB"
	@echo "  make db-dump-schema            Dump remote DDL schema into supabase/schemas/"
	@echo "  make db-dump-data              Dump remote table data into supabase/seed.sql"
	@echo "  make db-dump                   Dump both remote schema and data"
	@echo "  make deploy-functions          Deploy modified Edge Functions to remote project"
	@echo "  make deploy-functions-status   Check diff status of Supabase Edge Functions"
	@echo ""
	@echo "Local Dev Supabase Commands (make <name>-dev):"
	@echo "  make db-setup-dev              Initialize local DB (applies migrations & regens types)"
	@echo "  make db-reset-dev              Full destructive teardown, re-migration & setup"
	@echo "  make db-dump-schema-dev        Dump local DDL schema (in supabase/schemas/)"
	@echo "  make db-dump-data-dev          Dump local table data into supabase/seed.sql"
	@echo "  make db-dump-dev               Dump both local schema and data"
	@echo "  make migrate-status-dev        Display status of applied and pending local migrations"
	@echo "  make migrate-dev               Apply unapplied migrations to local Supabase DB"
	@echo "  make types-dev                 Regenerate TypeScript types from local Supabase DB"
	@echo ""
	@echo "Application & Dev Servers:"
	@echo "  make dev                       Start Vite dev server locally"
	@echo "  make docker-dev                Start rootless multi-container dev stack (live reload)"
	@echo "  make docker-prod               Build and start production container stack"

# ------------------------------------------------------------------------------
# Quality Gates & Linting
# ------------------------------------------------------------------------------
check: lint test

lint:
	pnpm run lint

test:
	pnpm run test

build:
	pnpm run build

# ------------------------------------------------------------------------------
# Remote Supabase Commands (make <name>)
# ------------------------------------------------------------------------------
migrate-status:
	npx --yes supabase migration list --linked

migrate:
	npx --yes supabase db push

types:
	npx --yes supabase gen types typescript --linked > src/lib/supabase/database.types.ts

db-dump-schema:
	python scripts/db_dump.py --linked --schema-only $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

db-dump-data:
	python scripts/db_dump.py --linked --data-only $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

db-dump:
	python scripts/db_dump.py --linked --both $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

deploy-functions:
	python scripts/deploy_edge_functions.py

deploy-functions-status:
	python scripts/deploy_edge_functions.py --status

# ------------------------------------------------------------------------------
# Local Supabase Commands (make <name>-dev)
# ------------------------------------------------------------------------------
db-setup-dev:
	python scripts/migrate.py -y

db-reset-dev:
	npx --yes supabase db reset
	python scripts/migrate.py -y

db-dump-schema-dev:
	python scripts/db_dump.py --local --schema-only $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

db-dump-data-dev:
	python scripts/db_dump.py --local --data-only $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

db-dump-dev:
	python scripts/db_dump.py --local --both $(if $(DIR),-d $(DIR),) $(if $(SCHEMA),-s $(SCHEMA),) $(if $(FILE),-f $(FILE),) $(ARGS)

migrate-status-dev:
	python scripts/migrate.py --status

migrate-dev:
	python scripts/migrate.py

types-dev:
	npx --yes supabase gen types typescript --local > src/lib/supabase/database.types.ts

# ------------------------------------------------------------------------------
# Local Development & Orchestration
# ------------------------------------------------------------------------------
dev:
	pnpm run dev

docker-dev:
	docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build --remove-orphans

docker-prod:
	docker compose up --build -d
