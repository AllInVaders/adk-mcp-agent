# ADK MCP Agent & Frontend Playground

This project contains a ReAct agent powered by Vertex AI Agent Engine and a modern React frontend chat dashboard.

## Project Structure

```
adk-mcp-agent/
├── integration_test_agent/   # Core agent package
│   ├── agent.py                 # Main agent and tool logic
│   ├── agent_engine_app.py      # Agent Engine application entrypoint
│   └── app_utils/               # Deployment tools and scripts
├── frontend/                 # React UI playground (Vite + CSS)
│   ├── src/                     # React source files (App.jsx, App.css)
│   ├── vite.config.js           # Vite config with gcloud local auth proxy
│   └── package.json
├── Makefile                  # Simple project command shortcuts
└── pyproject.toml            # Backend python dependencies
```

## Requirements

Ensure you have:
- **uv**: Python package manager - [Install](https://docs.astral.sh/uv/getting-started/installation/)
- **Node.js & npm**: For the React frontend - [Install](https://nodejs.org/)
- **Google Cloud SDK**: authenticated locally (`gcloud auth login`) - [Install](https://cloud.google.com/sdk/docs/install)

---

## Backend Commands (Root Directory)

| Command | Description |
|---------|-------------|
| `make install` | Sync backend dependencies |
| `make playground` | Launch local ADK CLI playground |
| `make deploy` | Deploy agent to Vertex AI Agent Engine |

To deploy to Vertex AI:
```bash
gcloud config set project genai-demos-avr-2024
make deploy
```

---

## Frontend Commands (in `frontend/` directory)

1. **Install dependencies**:
   ```bash
   cd frontend
   npm install
   ```

2. **Run local dev server**:
   ```bash
   npm run dev
   ```

The frontend will start at **http://localhost:5173/**. It automatically requests credentials from your active local `gcloud` session to authenticate requests to Vertex AI without exposing keys.
