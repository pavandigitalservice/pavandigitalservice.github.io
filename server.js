import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// Health check endpoints for container and readiness probes
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', uptime: process.uptime() });
});

app.get('/healthz', (req, res) => {
  res.status(200).send('OK');
});

// PWA headers for manifest and service worker
app.get('/manifest.webmanifest', (req, res) => {
  res.type('application/manifest+json');
  res.sendFile(path.join(__dirname, 'manifest.webmanifest'));
});

app.get('/sw.js', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.type('application/javascript');
  res.sendFile(path.join(__dirname, 'sw.js'));
});

// Serve static assets from project root
app.use(express.static(__dirname));

// Route handlers
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.get('/index.htm', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Branded 404 handler (matches GitHub Pages 404.html)
app.use((req, res) => {
  res.status(404).sendFile(path.join(__dirname, '404.html'));
});

// Fallback error handler
app.use((err, req, res, next) => {
  console.error('[Server Error]', err);
  res.status(500).send('Internal Server Error');
});

const server = app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
  console.log(`Ready on http://localhost:${PORT}`);
  console.log(`Local: http://localhost:${PORT}/`);
});

server.on('error', (err) => {
  console.error('[Server Listen Error]:', err);
  process.exit(1);
});

// Graceful termination handling with fast connection cleanup to prevent EADDRINUSE on restart
function shutdown(signal) {
  console.log(`${signal} signal received: closing HTTP server`);
  if (typeof server.closeAllConnections === 'function') {
    server.closeAllConnections();
  }
  server.close(() => {
    console.log('HTTP server closed');
    process.exit(0);
  });
  setTimeout(() => {
    process.exit(0);
  }, 500).unref();
}

process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('SIGINT', () => shutdown('SIGINT'));
