# Local tasks for Go Interview Questions & Answers.
# Run `make` or `make help` to list all targets.

SHELL := /bin/sh
NPX ?= npx
MD_GLOB ?= "**/*.md"
NODE_MAJOR_MIN := 22

.DEFAULT_GOAL := help
.PHONY: help check-env lint lint-fix links content-check ci pre-push workflows hooks

help: ## Show available targets
	@printf '\nUsage: make <target>\n\n'
	@awk 'BEGIN {FS = ":.*## "}; /^[a-zA-Z0-9_-]+:.*## / {printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}' $(MAKEFILE_LIST)
	@printf '\n'

check-env: ## Verify Node.js >= 22 and npx are available
	@command -v node >/dev/null 2>&1 || { echo "node not found; install Node 22+"; exit 1; }
	@node -e 'if (+process.versions.node.split(".")[0] < $(NODE_MAJOR_MIN)) { console.error("Node $(NODE_MAJOR_MIN)+ required, found " + process.versions.node); process.exit(1); }'
	@command -v $(NPX) >/dev/null 2>&1 || { echo "npx not found"; exit 1; }

lint: check-env ## Run markdownlint (same command as CI)
	$(NPX) --yes markdownlint-cli2 $(MD_GLOB)

lint-fix: check-env ## Auto-fix markdownlint issues
	$(NPX) --yes markdownlint-cli2 --fix $(MD_GLOB)

links: ## Check that relative Markdown links point to existing files
	node scripts/check-links.mjs

content-check: ## Check code fences, HTML in code blocks, invisible chars, final newline
	node scripts/check-content.mjs

ci: lint links content-check ## Run all checks that CI runs (use before pushing)

pre-push: ci ## Alias of ci, suitable for a git pre-push hook

workflows: ## Run GitHub Actions workflows locally with act (requires Docker + act)
	@command -v act >/dev/null 2>&1 || { echo "act is not installed: https://github.com/nektos/act"; exit 1; }
	act push

hooks: ## Install a local .git/hooks/pre-push hook that runs 'make pre-push'
	@printf '%s\n' '#!/bin/sh' 'set -e' 'exec make pre-push' > .git/hooks/pre-push
	@chmod +x .git/hooks/pre-push
	@printf 'Installed .git/hooks/pre-push\n'
