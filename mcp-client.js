const { Client } = require('@modelcontextprotocol/sdk/client/index.js');
const { StdioClientTransport } = require('@modelcontextprotocol/sdk/client/stdio.js');
const path = require('path');
require('dotenv').config();

let _mcpClient = null;

async function getMCPClient() {
  if (_mcpClient) return _mcpClient;

  const mcpServerPath = path.resolve(process.env.MCP_SERVER_PATH || './mcp-server/dist/index.js');
  
  const transport = new StdioClientTransport({
    command: 'node',
    args: [mcpServerPath]
  });

  const client = new Client(
    { name: 'ollama-opencode-bridge', version: '1.0.0' },
    { capabilities: {} }
  );

  transport.onclose = () => {
    console.log('[MCP-Client] Transport closed — will reconnect on next call.');
    _mcpClient = null;
  };

  await client.connect(transport);
  _mcpClient = client;
  console.log('[MCP-Client] Connected to OpenCode MCP server.');
  return _mcpClient;
}

async function executeTask(prompt) {
  let client;
  try {
    client = await getMCPClient();
  } catch (err) {
    _mcpClient = null;
    console.error('[MCP-Client] Failed to connect:', err.message);
    throw new Error(`MCP Connection Error: ${err.message}`);
  }

  try {
    console.log(`[MCP-Client] Starting task: "${prompt.slice(0, 50)}..."`);
    const taskResult = await client.callTool({
      name: 'opencode',
      arguments: {
        task: prompt,
        agent: 'build',
        sessionTitle: 'Ollama Bridge Task'
      }
    });

    if (taskResult.isError) {
      throw new Error(`OpenCode task failed to start: ${JSON.stringify(taskResult.content)}`);
    }

    const { taskId } = JSON.parse(taskResult.content[0].text);
    console.log(`[MCP-Client] Started background task ${taskId}`);

    let isDone = false;
    let finalResult = null;
    let attempts = 0;
    const maxAttempts = parseInt(process.env.OPENCODE_TIMEOUT_ATTEMPTS || '150', 10);

    while (!isDone && attempts < maxAttempts) {
      await new Promise(r => setTimeout(r, 2000));
      attempts++;

      const sessionsResult = await client.callTool({
        name: 'opencode_sessions',
        arguments: { status: 'all', limit: 10 }
      });

      const { sessions } = JSON.parse(sessionsResult.content[0].text);
      const mySession = sessions.find(s => s.taskId === taskId);

      if (!mySession) {
        console.log(`[MCP-Client] Task ${taskId} not found in sessions, waiting...`);
        continue;
      }

      if (mySession.status === 'completed' || mySession.status === 'failed') {
        isDone = true;
        finalResult = (mySession.output && mySession.output.trim())
          ? mySession.output
          : (mySession.status === 'completed' ? '[OpenCode] Task completed successfully.' : '[OpenCode] Task failed during execution.');
        console.log(`[MCP-Client] Task ${taskId} finished with status: ${mySession.status}`);
      } else if (mySession.status === 'input_required') {
        console.log(`[MCP-Client] Task ${taskId} requires input, auto-responding...`);
        await client.callTool({
          name: 'opencode_respond',
          arguments: { taskId, response: 'Please proceed using your best judgment.' }
        });
      }
    }

    if (!finalResult) {
      throw new Error(`Task ${taskId} timed out after ${maxAttempts * 2}s.`);
    }

    return finalResult;
  } catch (err) {
    console.error('[MCP-Client] Execution Error:', err);
    throw err;
  }
}

module.exports = { executeTask };
