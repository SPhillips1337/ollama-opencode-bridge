# Usage Guide

This guide provides detailed instructions on how to configure and use the Ollama Opencode Bridge.

## Configuration

The bridge is configured via the `.env` file in the root directory:

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | The port the bridge server listens on. | `11435` |
| `MCP_SERVER_PATH` | Path to the OpenCode MCP server executable. | `./mcp-server/dist/index.js` |
| `OPENCODE_TIMEOUT_ATTEMPTS` | How many times to poll for task completion (2s per attempt). | `150` (5 mins) |

## API Endpoints

### 1. List Models
**GET** `/api/tags`

Returns the list of available models. The bridge exposes OpenCode as `opencode:latest`.

### 2. Generate Completion
**POST** `/api/generate`

Triggers a one-off task execution.

**Payload:**
```json
{
  "model": "opencode",
  "prompt": "Create a new React component for a glassy button",
  "stream": false
}
```

### 3. Chat Completion
**POST** `/api/chat`

Handles multi-turn conversations by concatenating message history into a single prompt for OpenCode.

**Payload:**
```json
{
  "model": "opencode",
  "messages": [
    { "role": "user", "content": "Refactor the existing styles in src/App.css" }
  ]
}
```

## Integration Examples

### Using `curl`
```bash
curl -X POST http://localhost:11435/api/generate \
     -H "Content-Type: application/json" \
     -d '{"model": "opencode", "prompt": "Analyze the current project structure"}'
```

### Using the Ollama Python Library
```python
from ollama import Client

client = Client(host='http://localhost:11435')
response = client.generate(model='opencode', prompt='Write a test for the server.js file')
print(response['response'])
```

## How it Works
When a request is received, the bridge:
1. Translates the prompt into an **OpenCode** task.
2. Connects to the local **MCP Server** via `stdio`.
3. Starts the task and receives a `taskId`.
4. Polls the `opencode_sessions` tool until the task is `completed` or `failed`.
5. Returns the final console output back to you in Ollama format.
