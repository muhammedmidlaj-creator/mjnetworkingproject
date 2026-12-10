import path from 'node:path';
import fs from 'node:fs';
import express from 'express';
import cookieParser from 'cookie-parser';
import { api } from './routes.js';
import { attachUser } from './auth.js';
import { seedContent, ensureAdmin, syncAdminRoles } from './seed.js';

const app = express();
const PORT = Number(process.env.PORT) || 3001;
const ROOT = process.cwd();
const DIST = path.join(ROOT, 'dist');

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(express.json({ limit: '512kb' }));
app.use(cookieParser());

app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  res.setHeader(
    'Content-Security-Policy',
    [
      "default-src 'self'",
      "img-src 'self' data: blob:",
      "style-src 'self' 'unsafe-inline'",
      "script-src 'self'",
      "font-src 'self' data:",
      "connect-src 'self'",
      "worker-src 'self'",
      "manifest-src 'self'",
      "frame-ancestors 'none'",
      "base-uri 'self'",
      "form-action 'self'",
    ].join('; '),
  );
  next();
});

app.use('/api', attachUser, api);

app.use(
  express.static(DIST, {
    index: false,
    setHeaders(res, filePath) {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (filePath.endsWith('sw.js') || filePath.endsWith('manifest.webmanifest')) {
        res.setHeader('Cache-Control', 'no-cache');
      }
    },
  }),
);

// SPA fallback for client-side routes.
app.get(/^\/(?!api\/).*/, (req, res, next) => {
  const indexFile = path.join(DIST, 'index.html');
  if (!fs.existsSync(indexFile)) {
    return res.status(503).type('text/plain').send('Build the client first: npm run build');
  }
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(indexFile, (error) => (error ? next(error) : undefined));
});

// eslint-disable-next-line no-unused-vars
app.use((error, req, res, next) => {
  const status = error.status || 500;
  if (status >= 500) console.error('[api]', error.message);
  if (res.headersSent) return;
  res.status(status).json({ error: status >= 500 ? 'സർവറിൽ പ്രശ്നം ഉണ്ടായി. വീണ്ടും ശ്രമിക്കുക.' : error.message });
});

async function bootstrap() {
  try {
    const result = await seedContent();
    const admin = await ensureAdmin();
    const promoted = await syncAdminRoles();
    console.log(
      `[seed] content ${result.seeded ? 'written' : 'already present'} · admin ${admin.created ? 'created' : 'ready'} · roles synced ${promoted}`,
    );
  } catch (error) {
    console.error('[seed] failed', error.message);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[mj-tech-academy] listening on http://0.0.0.0:${PORT}`);
  });
}

bootstrap();
