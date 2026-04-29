# Agent Architecture

The Ollama Opencode Bridge orchestrates two primary specialized entities to fulfill requests.

## 1. The Bridge (Protocol Translator)
The **Bridge** acts as the interface layer. Its primary responsibility is translation and lifecycle management.

- **Role**: Translation & Orchestration.
- **Capabilities**:
    - Parsing Ollama API requests (Generate/Chat).
    - Mapping conversation history into actionable task descriptions.
    - Managing the persistence of the MCP connection.
    - Polling background sessions and aggregating results.
- **Goal**: To make complex, multi-step agentic workflows look like a simple text-in-text-out completion to the end user.

## 2. OpenCode CLI (The Builder)
The **OpenCode CLI** (accessed via the internal MCP server) is the execution engine.

- **Role**: Autonomous Software Engineer.
- **Capabilities**:
    - Local filesystem access.
    - Command execution (npm, git, etc.).
    - Code generation and refactoring.
    - Multi-turn task execution with self-correction.
- **Goal**: To execute the user's prompt by taking whatever technical actions are necessary in the local environment.

---

## Interaction Flow

```mermaid
sequenceDiagram
    participant User as Ollama Client
    participant Bridge as Bridge Server (Node.js)
    participant MCP as OpenCode MCP Server
    participant FS as Local Filesystem

    User->>Bridge: POST /api/generate {prompt}
    Bridge->>MCP: CallTool: opencode {task: prompt}
    MCP->>FS: Reads/Writes Files
    MCP->>Bridge: returns {taskId}
    
    loop Polling
        Bridge->>MCP: CallTool: opencode_sessions {taskId}
        MCP-->>Bridge: returns status (running...)
    end
    
    MCP->>Bridge: returns status (completed) + output
    Bridge->>User: returns {response: output}
```
