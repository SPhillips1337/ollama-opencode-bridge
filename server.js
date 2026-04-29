const express = require('express');
const { executeTask } = require('./mcp-client');
require('dotenv').config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 11434;

// Ollama API endpoints

// List models
app.get('/api/tags', (req, res) => {
  res.json({
    models: [
      {
        name: 'opencode:latest',
        modified_at: new Date().toISOString(),
        size: 0,
        digest: 'opencode-digest'
      }
    ]
  });
});

// Generate completion
app.post('/api/generate', async (req, res) => {
  const { model, prompt, stream = false } = req.body;

  if (!prompt) {
    return res.status(400).json({ error: 'Prompt is required' });
  }

  console.log(`[API] /api/generate called with prompt: "${prompt.slice(0, 50)}..."`);

  try {
    const result = await executeTask(prompt);

    if (stream) {
      // Very basic streaming implementation (just one chunk)
      res.setHeader('Content-Type', 'application/x-ndjson');
      res.write(JSON.stringify({
        model: model || 'opencode',
        created_at: new Date().toISOString(),
        response: result,
        done: true
      }) + '\n');
      res.end();
    } else {
      res.json({
        model: model || 'opencode',
        created_at: new Date().toISOString(),
        response: result,
        done: true
      });
    }
  } catch (err) {
    console.error('[API] Error in /api/generate:', err);
    res.status(500).json({ error: err.message });
  }
});

// Chat completion
app.post('/api/chat', async (req, res) => {
  const { model, messages, stream = false } = req.body;

  if (!messages || !Array.isArray(messages)) {
    return res.status(400).json({ error: 'Messages array is required' });
  }

  // Convert messages to a single prompt for OpenCode
  const prompt = messages.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n\n');
  
  console.log(`[API] /api/chat called with ${messages.length} messages`);

  try {
    const result = await executeTask(prompt);

    if (stream) {
      res.setHeader('Content-Type', 'application/x-ndjson');
      res.write(JSON.stringify({
        model: model || 'opencode',
        created_at: new Date().toISOString(),
        message: { role: 'assistant', content: result },
        done: true
      }) + '\n');
      res.end();
    } else {
      res.json({
        model: model || 'opencode',
        created_at: new Date().toISOString(),
        message: { role: 'assistant', content: result },
        done: true
      });
    }
  } catch (err) {
    console.error('[API] Error in /api/chat:', err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Ollama Opencode Bridge running on http://0.0.0.0:${PORT}`);
});
