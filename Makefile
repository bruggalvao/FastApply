# Atalhos para os comandos de cada parte. A regra de cada comando continua na pasta da parte.
# No Windows, rode no Git Bash: veja "Como rodar" no README.

DIR_frontend := frontend
DIR_robo := apply_automation
PARTES := frontend robo backend
# Mesmas versões da CI. O `go run` baixa na primeira vez, sem instalar nada.
GOLANGCI_LINT := go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.16.0
GOVULNCHECK := go run golang.org/x/vuln/cmd/govulncheck@v1.11.0

.DEFAULT_GOAL := help
.PHONY: help setup up down logs lint format typecheck test check banco \
	$(foreach c,lint format typecheck test check,$(addprefix $(c)-,$(PARTES)))

help: ## Mostra os comandos
	@echo "Uso: make <comando>"
	@echo
	@grep -hE '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*## "} {printf "  %-12s %s\n", $$1, $$2}'
	@sed -n 's/^#> \{0,1\}//p' $(MAKEFILE_LIST)

# O make do Windows estraga acento em linha de comando, então o texto com acento vem destas linhas.
#>
#> Para rodar numa parte só, some -frontend, -robo ou -backend ao comando de qualidade.
#> Exemplo: make test-frontend
#>   make lint-frontend, lint-robo, lint-backend                 Procura erros comuns
#>   make format-frontend, format-robo, format-backend           Arruma o estilo do código
#>   make typecheck-frontend, typecheck-robo, typecheck-backend   Confere os tipos
#>   make test-frontend, test-robo, test-backend                 Roda os testes
#>   make check-frontend, check-robo, check-backend              Roda todas as verificações da parte

## Ambiente

setup: ## Confere Node, Go e Docker, cria os .env que faltam e instala as dependências
	@falta=""; \
	node -e 'process.exit(Number(process.versions.node.split(".")[0]) < 22 ? 1 : 0)' 2>/dev/null \
		|| falta="$$falta\n  - Node 22 ou mais novo: https://nodejs.org (no Windows: winget install OpenJS.NodeJS.LTS)"; \
	command -v go >/dev/null 2>&1 \
		|| falta="$$falta\n  - Go: https://go.dev/dl (no Windows: winget install GoLang.Go)"; \
	command -v docker >/dev/null 2>&1 \
		|| falta="$$falta\n  - Docker: https://www.docker.com/products/docker-desktop (no Windows: winget install Docker.DockerDesktop)"; \
	if [ -n "$$falta" ]; then printf "Falta instalar:%b\n" "$$falta"; exit 1; fi
	@for f in .env backend/.env apply_automation/.env; do \
		if [ -f "$$f" ]; then echo "$$f existe: mantido"; \
		else cp "$$f.example" "$$f" && echo "$$f criado a partir do $$f.example"; fi; \
	done
	cd frontend && npm ci
	cd apply_automation && npm ci
	cd backend && go mod download

up: ## Sobe portal, API e banco e acompanha as mudanças nos arquivos
	docker compose up --watch

down: ## Desliga tudo. Os dados do banco continuam guardados
	docker compose down

logs: ## Mostra os logs de tudo que está rodando
	docker compose logs -f

## Qualidade. Cada comando roda nas três partes.

lint: lint-frontend lint-robo lint-backend ## Procura erros comuns

format: format-frontend format-robo format-backend ## Arruma o estilo do código. Muda arquivos

typecheck: typecheck-frontend typecheck-robo typecheck-backend ## Confere os tipos

test: test-frontend test-robo test-backend ## Roda os testes

check: ## Roda todas as verificações, sem mudar arquivos, e diz qual parte falhou
	@falhou=""; \
	for p in $(PARTES); do $(MAKE) --no-print-directory check-$$p || falhou="$$falhou $$p"; done; \
	if [ -n "$$falhou" ]; then echo; echo "make check falhou em:$$falhou"; exit 1; fi; \
	echo; echo "make check: tudo certo"

# Portal e robô: os mesmos scripts npm.

lint-frontend lint-robo: lint-%:
	cd $(DIR_$*) && npm run lint

format-frontend format-robo: format-%:
	cd $(DIR_$*) && npm run format

typecheck-frontend typecheck-robo: typecheck-%:
	cd $(DIR_$*) && npm run typecheck

test-frontend test-robo: test-%:
	cd $(DIR_$*) && npm test

check-frontend: lint-frontend typecheck-frontend test-frontend
	cd frontend && npm run format:check
	cd frontend && npm run build

check-robo: lint-robo typecheck-robo test-robo
	cd apply_automation && npm run format:check

# API: os comandos de backend/README.md.

lint-backend:
	cd backend && go vet ./...
	cd backend && $(GOLANGCI_LINT) run ./...

format-backend:
	cd backend && $(GOLANGCI_LINT) fmt ./...

typecheck-backend:
	cd backend && go build ./...

# Os testes usam um PostgreSQL de verdade.
banco:
	docker compose up -d --wait database

test-backend: banco
	cd backend && go test -race -cover ./...

check-backend: typecheck-backend lint-backend test-backend
	cd backend && $(GOVULNCHECK) ./...
