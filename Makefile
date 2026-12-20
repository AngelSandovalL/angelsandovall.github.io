.PHONY: dev-api dev-ui build test validate export-cv sam-build sam-deploy

PYTHON ?= python
NPM ?= npm

# Local hot-reload backend (Terminal 1)
dev-api:
	uvicorn src.api.server:app --reload --port 8000

# Local hot-reload frontend (Terminal 2)
dev-ui:
	cd frontend && $(NPM) run dev

# Production frontend bundle
build:
	cd frontend && $(NPM) run build

# Automated tests + bilingual content validation
test:
	$(PYTHON) -m src.scripts.validate_content
	pytest -v

validate:
	$(PYTHON) -m src.scripts.validate_content

# Regenerate ATS-friendly ES/EN PDFs from content/cv/*.md
export-cv:
	$(PYTHON) -m src.scripts.export_cv_pdf

# AWS SAM custom Makefile builder for PortfolioApiFunction (packages minimal Lambda artifact)
build-PortfolioApiFunction:
	mkdir -p "$(ARTIFACTS_DIR)"
	cp -R src "$(ARTIFACTS_DIR)/src"
	mkdir -p "$(ARTIFACTS_DIR)/data"
	cp data/portfolio.es.json data/portfolio.en.json "$(ARTIFACTS_DIR)/data/"
	python3 -m pip install -r requirements-lambda.txt -t "$(ARTIFACTS_DIR)" --no-cache-dir
	find "$(ARTIFACTS_DIR)" -type d -name "__pycache__" -exec rm -rf {} +

sam-build:
	sam build --config-file infra/samconfig.toml

sam-deploy:
	sam deploy --config-file infra/samconfig.toml
