require('dotenv').config();
const express = require('express');
const fs = require('fs');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const PORT = 3000;
const MODEL_NAME = 'gemini-flash-latest'; // Update as needed

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

app.get('/api/graph', (req, res) => {
  try {
    const graphPath = path.join(__dirname, 'onco_knowledge_base.json');
    const raw = fs.readFileSync(graphPath, 'utf8');
    res.json(JSON.parse(raw));
  } catch (err) {
    console.error('GRAPH LOAD ERROR:', err.message);
    res.status(500).json({ error: 'Failed to load graph data.', details: err.message });
  }
});

app.post('/api/chat', async (req, res) => {
  const message = (req.body && req.body.message ? String(req.body.message) : '').trim();
  if (!message) {
    return res.status(400).json({ error: 'Message is required.' });
  }

  let systemInstructions = '';
  let contextText = '';

  try {
    systemInstructions = fs.readFileSync(path.join(__dirname, 'agent_instructions.json'), 'utf8');
  } catch (err) {
    console.error('INSTRUCTION LOAD ERROR:', err.message);
  }

  try {
    contextText = fs.readFileSync(path.join(__dirname, 'context.txt'), 'utf8');
  } catch (err) {
    console.error('CONTEXT LOAD ERROR:', err.message);
  }

  const prompt = [
    'System Instructions:',
    systemInstructions,
    '',
    'Context:',
    contextText,
    '',
    'User Message:',
    message
  ].join('\n');

  try {
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    res.json({ reply: text });
  } catch (err) {
    console.error('GEMINI API ERROR:', err.message);
    res.status(500).json({ error: 'AI request failed.', details: err.message });
  }
});

app.listen(PORT, () => {
  console.log('SERVER RUNNING');
  console.log(`Open http://localhost:${PORT}`);
  console.log(`Model Configured: ${MODEL_NAME}`);
});
