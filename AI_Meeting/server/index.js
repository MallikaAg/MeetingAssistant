// // server/index.js
// require('dotenv').config();
// const express = require('express');
// const http = require('http');
// const cors = require('cors');
// const { Server } = require('socket.io');
// const { randomUUID } = require('crypto');

// const app = express();
// const server = http.createServer(app);
// const io = new Server(server, {
//   cors: { origin: 'http://localhost:3000', methods: ['GET','POST','PATCH'] }
// });

// app.use(cors());
// app.use(express.json());

// // In-memory task store (demo only)
// let TASKS = []; // {id, text, owner, done}

// io.on('connection', (socket) => {
//   console.log('socket connected:', socket.id);
//   socket.emit('tasks_updated', TASKS);
// });

// function broadcastTasks() {
//   io.emit('tasks_updated', TASKS);
// }

// async function hfSummarize(text) {
//   try {
//     const resp = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
//       method: 'POST',
//       headers: {
//         Authorization: `Bearer ${process.env.HF_TOKEN}`,
//         'Content-Type': 'application/json'
//       },
//       body: JSON.stringify({
//         inputs: text,
//         parameters: { max_length: 120, min_length: 30, do_sample: false }
//       })
//     });
//     const data = await resp.json();
//     const sum =
//       (Array.isArray(data) && data[0]?.summary_text) ||
//       data?.summary_text ||
//       data?.generated_text;
//     return sum;
//   } catch (e) {
//     return null;
//   }
// }

// function naiveExtractiveSummary(text, maxSentences = 3) {
//   const sentences = text.split(/(?<=[.?!])\s+/).filter(Boolean);
//   return sentences.slice(0, maxSentences).join(' ');
// }

// function extractTasksFromText(text, max = 5) {
//   const lines = text
//     .split(/\n|(?<=[.?!])\s+/)
//     .map(s => s.trim())
//     .filter(Boolean);
//   const keyWords = /(\bneed to\b|\bwill\b|\bby\b|\bdue\b|\baction\b|\bassign\b|\btask\b|\bowner\b)/i;
//   const picked = [];
//   for (const l of lines) {
//     if (keyWords.test(l)) picked.push(l);
//     if (picked.length >= max) break;
//   }
//   if (picked.length === 0) picked.push(...lines.slice(0, Math.min(max, lines.length)));
//   return picked.slice(0, max).map(t => ({
//     id: randomUUID(),
//     text: t.replace(/^[•\-*\d.)\s]+/, '').trim(),
//     owner: null,
//     done: false
//   }));
// }

// app.get('/health', (_, res) => res.json({ ok: true }));

// // 1) Summarize endpoint
// app.post('/summarize', async (req, res) => {
//   const { transcript = '' } = req.body || {};
//   if (!transcript.trim()) return res.status(400).json({ error: 'transcript is required' });

//   let summary = await hfSummarize(transcript);
//   if (!summary) summary = naiveExtractiveSummary(transcript);

//   const tasks = extractTasksFromText(summary || transcript);
//   return res.json({ summary, tasks });
// });

// // 2) Bulk add tasks to store
// app.post('/tasks/bulk', (req, res) => {
//   const { tasks = [] } = req.body || {};
//   const valid = tasks
//     .filter(t => t?.text)
//     .map(t => ({ id: t.id || randomUUID(), text: t.text, owner: t.owner || null, done: !!t.done }));
//   TASKS = [...TASKS, ...valid];
//   broadcastTasks();
//   res.json(TASKS);
// });

// // 3) List tasks
// app.get('/tasks', (_, res) => res.json(TASKS));

// // 4) Toggle/update single task
// app.patch('/tasks/:id', (req, res) => {
//   const { id } = req.params;
//   const { done, text, owner } = req.body || {};
//   let updated = null;
//   TASKS = TASKS.map(t => {
//     if (t.id === id) {
//       updated = { ...t, 
//         done: typeof done === 'boolean' ? done : t.done,
//         text: typeof text === 'string' ? text : t.text,
//         owner: owner ?? t.owner
//       };
//       return updated;
//     }
//     return t;
//   });
//   if (!updated) return res.status(404).json({ error: 'task not found' });
//   broadcastTasks();
//   res.json(updated);
// });

// const PORT = 4000;
// server.listen(PORT, () => console.log(`API + Socket.io on http://localhost:${PORT}`));




require('dotenv').config();
console.log("HF_TOKEN loaded:", process.env.HF_TOKEN ? process.env.HF_TOKEN.slice(0,10) + "..." : "MISSING");
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const { randomUUID } = require('crypto');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET','POST','PATCH'] }
});

app.use(cors());
app.use(express.json());

// In-memory task store (demo only)
let TASKS = []; // {id, text, owner, done}

io.on('connection', (socket) => {
  console.log('socket connected:', socket.id);
  socket.emit('tasks_updated', TASKS);
});

function broadcastTasks() {
  io.emit('tasks_updated', TASKS);
}

// --- Helpers ---
async function hfSummarize(text) {
  try {
    const resp = await fetch('https://api-inference.huggingface.co/models/facebook/bart-large-cnn', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.HF_TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        inputs: text,
        parameters: { max_length: 120, min_length: 30, do_sample: false }
      })
    });
    const data = await resp.json();
    console.log("HF raw response:" , data);
    const sum =
      (Array.isArray(data) && data[0]?.summary_text) ||
      data?.summary_text ||
      data?.generated_text;
    return sum;
  } catch (e) {
    return null;
  }
}

function naiveExtractiveSummary(text, maxSentences = 3) {
  const sentences = text.split(/(?<=[.?!])\s+/).filter(Boolean);
  return sentences.slice(0, maxSentences).join(' ');
}

function extractTasksFromText(text, max = 5) {
  const lines = text
    .split(/\n|(?<=[.?!])\s+/)
    .map(s => s.trim())
    .filter(Boolean);
  const keyWords = /(\bneed to\b|\bwill\b|\bby\b|\bdue\b|\baction\b|\bassign\b|\btask\b|\bowner\b)/i;
  const picked = [];
  for (const l of lines) {
    if (keyWords.test(l)) picked.push(l);
    if (picked.length >= max) break;
  }
  if (picked.length === 0) picked.push(...lines.slice(0, Math.min(max, lines.length)));
  return picked.slice(0, max).map(t => ({
    id: randomUUID(),
    text: t.replace(/^[•\-*\d.)\s]+/, '').trim(),
    owner: null,
    done: false
  }));
}

// --- Routes ---
app.get('/health', (_, res) => res.json({ ok: true }));

// NEW unified route
app.post('/analyze', async (req, res) => {
  const { transcript = '' } = req.body || {};
  if (!transcript.trim()) return res.status(400).json({ error: 'transcript is required' });

  let summary = await hfSummarize(transcript);
  if (!summary) summary = naiveExtractiveSummary(transcript);

  const tasks = extractTasksFromText(transcript);

  return res.json({ summary, tasks });
});

// Add bulk tasks into store
app.post('/tasks/bulk', (req, res) => {
  const { tasks = [] } = req.body || {};
  const valid = tasks
    .filter(t => t?.text)
    .map(t => ({ id: t.id || randomUUID(), text: t.text, owner: t.owner || null, done: !!t.done }));
  TASKS = [...TASKS, ...valid];
  broadcastTasks();
  res.json(TASKS);
});

// List tasks
app.get('/tasks', (_, res) => res.json(TASKS));

// Toggle/update single task
app.patch('/tasks/:id', (req, res) => {
  const { id } = req.params;
  const { done, text, owner } = req.body || {};
  let updated = null;
  TASKS = TASKS.map(t => {
    if (t.id === id) {
      updated = {
        ...t,
        done: typeof done === 'boolean' ? done : t.done,
        text: typeof text === 'string' ? text : t.text,
        owner: owner ?? t.owner
      };
      return updated;
    }
    return t;
  });
  if (!updated) return res.status(404).json({ error: 'task not found' });
  broadcastTasks();
  res.json(updated);
});

const PORT = 4000;
server.listen(PORT, () => console.log(`API + Socket.io on http://localhost:${PORT}`));

