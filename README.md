# Ollama Opencode Bridge 🌉

The **Ollama Opencode Bridge** allows you to use the [OpenCode MCP](https://github.com/SPhillips1337/Better-OpenCodeMCP) server through an Ollama-compatible API. This enables any tool that expects an Ollama endpoint (like Open WebUI, Ollama-python, or various IDE plugins) to leverage OpenCode's automated software engineering capabilities.

## Features

- **Standard Ollama API**: Supports `/api/generate`, `/api/chat`, and `/api/tags`.
- **Seamless MCP Integration**: Bundles and manages the OpenCode MCP server internally.
- **Automated Workflows**: Automatically handles task polling and "input required" prompts from OpenCode.
- **Self-Contained**: Includes everything needed to bridge your favorite local LLM tools to OpenCode.

## Quick Start

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Bridge**:
   ```bash
   node server.js
   ```
   The bridge runs on `http://localhost:11435` by default.

3. **Verify Connection**:
   ```bash
   curl http://localhost:11435/api/tags
   ```

## Why Port 11435?
By default, the bridge uses port **11435** to avoid conflicts with a standard Ollama installation (which uses 11434). This allows you to run both side-by-side. You can change this in the `.env` file.

## Acknowledgements
Inspired by the [Ollama Gemini Bridge](https://github.com/SPhillips1337/Ollama-Gemini-Bridge).
Built with the [Model Context Protocol (MCP)](https://modelcontextprotocol.io/).
