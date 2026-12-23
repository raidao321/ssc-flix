import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const port = Number(process.env.PORT) || 3000;
const host = '0.0.0.0';

app.disable('x-powered-by');

// Serve the same public shell directories deployed by .github/workflows/pages.yml
for (const dir of ['src', 'assets', 'vendor']) {
  app.use(`/${dir}`, express.static(path.join(root, dir), {
    dotfiles: 'deny',
    fallthrough: false,
  }));
}

for (const file of ['index.html', 'manifest.webmanifest', 'sw.js']) {
  app.get(`/${file}`, (_req, res) => {
    res.sendFile(path.join(root, file));
  });
}

app.get('/', (_req, res) => {
  res.sendFile(path.join(root, 'index.html'));
});

app.use((err, _req, res, next) => {
  if (err?.status === 404 || err?.code === 'ENOENT') {
    return res.status(404).end();
  }
  return next(err);
});

app.use((req, res) => {
  if (req.method === 'GET' && req.accepts('html')) {
    return res.sendFile(path.join(root, 'index.html'));
  }
  return res.status(404).end();
});

app.listen(port, host, () => {
  console.log(`Testbank listening on http://${host}:${port}`);
});
