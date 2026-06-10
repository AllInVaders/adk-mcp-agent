# Install dependencies using uv package manager
install:
	@command -v uv >/dev/null 2>&1 || { echo "uv is not installed. Installing uv..."; curl -LsSf https://astral.sh/uv/0.8.13/install.sh | sh; source $$HOME/.local/bin/env; }
	uv sync

# Launch local dev playground
playground:
	@echo "==============================================================================="
	@echo "| 🚀 Starting your agent playground...                                        |"
	@echo "==============================================================================="
	uv run adk web . --port 8501 --reload_agents

# Deploy the agent remotely to Vertex AI Agent Engine
deploy:
	# Export dependencies to requirements file
	(UV_DEFAULT_INDEX=https://pypi.org/simple uv export --no-hashes --no-header --no-dev --no-emit-project --no-annotate > integration_test_agent/app_utils/.requirements.txt 2>/dev/null || \
	UV_DEFAULT_INDEX=https://pypi.org/simple uv export --no-hashes --no-header --no-dev --no-emit-project > integration_test_agent/app_utils/.requirements.txt) && \
	UV_DEFAULT_INDEX=https://pypi.org/simple GCLOUD_ACCESS_TOKEN=$$(gcloud auth print-access-token) uv run -m integration_test_agent.app_utils.deploy \
		--source-packages=./integration_test_agent \
		--entrypoint-module=integration_test_agent.agent_engine_app \
		--entrypoint-object=agent_engine \
		--requirements-file=integration_test_agent/app_utils/.requirements.txt \
		--agent-identity \
		$(if $(filter command line,$(origin SECRETS)),--set-secrets="$(SECRETS)")