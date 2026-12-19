import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiRouter } from './src/server/apiRouter.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function readCliFlag(flagName: string): string | undefined {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === `--${flagName}` && i + 1 < args.length) {
      return args[i + 1];
    }
    if (arg.startsWith(`--${flagName}=`)) {
      return arg.slice(flagName.length + 3);
    }
  }
  return undefined;
}

const cliPortRaw = readCliFlag('port');
const parsedCliPort = cliPortRaw ? Number(cliPortRaw) : NaN;
const parsedEnvPort = process.env.PORT ? Number(process.env.PORT) : NaN;
const PORT =
  Number.isFinite(parsedCliPort) && parsedCliPort > 0
    ? parsedCliPort
    : Number.isFinite(parsedEnvPort) && parsedEnvPort > 0
      ? parsedEnvPort
      : 3000;
const HOST = readCliFlag('host') || process.env.HOST || '0.0.0.0';
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);

  // Baseline security headers for the API and hosted/preview frontend.
  app.disable('x-powered-by');
  const strictFrameDeny = process.env.STRICT_FRAME_DENY === 'true';
  const scriptSrc = IS_PRODUCTION
    ? "'self' 'wasm-unsafe-eval'"
    : "'self' 'unsafe-inline' 'unsafe-eval' 'wasm-unsafe-eval'";
  const astroImageHosts =
    'https://esahubble.org https://cdn.esahubble.org https://esawebb.org https://cdn.esawebb.org https://thumb.wikimedia.org https://upload.wikimedia.org https://cdn.eso.org';
  const astroModelHosts =
    'https://raw.githubusercontent.com https://assets.science.nasa.gov';
  const connectSrc = IS_PRODUCTION
    ? `'self' blob: data: https://api.open-meteo.com https://formsubmit.co https://*.supabase.co https://observatorium-orion-api.onrender.com ${astroImageHosts} ${astroModelHosts}`
    : `'self' blob: data: ws://localhost:* ws://127.0.0.1:* https://api.open-meteo.com https://formsubmit.co https://*.supabase.co https://observatorium-orion-api.onrender.com ${astroImageHosts} ${astroModelHosts}`;
  const frameAncestors = strictFrameDeny
    ? "'none'"
    : "'self' https://aistudio.google.com https://*.aistudio.google.com https://makersuite.google.com https://*.google.com https://*.googleusercontent.com https://*.run.app";
  const cspHeader = [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "worker-src 'self' blob:",
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' https://fonts.gstatic.com data:",
    "img-src 'self' data: blob: https:",
    `connect-src ${connectSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    `frame-ancestors ${frameAncestors}`,
    "form-action 'self' https://formsubmit.co",
  ].join('; ');

  app.use((req, res, next) => {
    res.setHeader('Content-Security-Policy', cspHeader);
    res.setHeader('X-Content-Type-Options', 'nosniff');
    if (strictFrameDeny) {
      res.setHeader('X-Frame-Options', 'DENY');
    }
    res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });
  const envOrigins = (process.env.ALLOWED_ORIGINS || 'https://dgio45355.github.io')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (process.env.APP_URL) {
    try {
      envOrigins.push(new URL(process.env.APP_URL).origin);
    } catch {
      // Ignore invalid APP_URL
    }
  }
  const devOrigins = IS_PRODUCTION ? [] : ['http://localhost:3000', 'http://127.0.0.1:3000'];
  const allowedOrigins = Array.from(new Set([...envOrigins, ...devOrigins]));

  app.use((req, res, next) => {
    const origin = req.headers.origin;
    const hostHeader = req.headers.host;
    const isSameHostOrigin =
      Boolean(origin && hostHeader) &&
      (origin === `https://${hostHeader}` || origin === `http://${hostHeader}`);
    if (origin && (allowedOrigins.includes(origin) || isSameHostOrigin)) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    }
    if (req.method === 'OPTIONS') {
      res.sendStatus(204);
      return;
    }
    next();
  });

  app.use(express.json({ limit: '4mb' }));
  app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction) => {
    if (err && typeof err === 'object' && 'type' in err && (err as { type?: string }).type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Neplatný JSON formát požiadavky.' });
      return;
    }
    next(err);
  });
  app.use('/api', createApiRouter());

  // Serve Stellarium raw .jsonl.gz data without Content-Encoding: gzip so WASM's z_uncompress_gz receives the compressed bytes directly.
  app.get('/stellarium/skydata/:fileName', (req, res, next) => {
    const fileName = req.params.fileName || '';
    if (!fileName.endsWith('.jsonl.gz') || fileName.includes('..') || fileName.includes('/')) {
      next();
      return;
    }
    const baseDir = IS_PRODUCTION
      ? path.resolve(__dirname, 'dist', 'stellarium', 'skydata')
      : path.resolve(__dirname, 'public', 'stellarium', 'skydata');
    const resolved = path.join(baseDir, fileName);
    if (!fs.existsSync(resolved)) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'application/octet-stream');
    res.removeHeader('Content-Encoding');
    res.sendFile(resolved);
  });

  let cachedIllustrationMap: Map<string, string> | null = null;
  app.get('/images/illustrations/obj/:fileName', async (req, res, next) => {
    const fileName = req.params.fileName || '';
    if (!fileName.endsWith('.svg') || fileName.includes('..') || fileName.includes('/')) {
      next();
      return;
    }
    const baseDir = IS_PRODUCTION
      ? path.resolve(__dirname, 'dist', 'images', 'illustrations', 'obj')
      : path.resolve(__dirname, 'public', 'images', 'illustrations', 'obj');
    const resolved = path.join(baseDir, fileName);
    if (fs.existsSync(resolved)) {
      res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
      res.sendFile(resolved);
      return;
    }
    const id = fileName.slice(0, -4);
    if (!cachedIllustrationMap) {
      const [{ ENCYCLOPEDIA_ARTICLES }, { VERIFIED_ENCYCLOPEDIA_MEDIA }, { buildArticleSvg }] =
        await Promise.all([
          import('./src/data/encyclopediaDatabase.ts'),
          import('./src/data/encyclopediaVerifiedMedia.ts'),
          import('./src/utils/encyclopediaSvgGenerator.ts'),
        ]);
      cachedIllustrationMap = new Map<string, string>();
      for (const article of ENCYCLOPEDIA_ARTICLES) {
        if (!VERIFIED_ENCYCLOPEDIA_MEDIA[article.id]) {
          cachedIllustrationMap.set(article.id, buildArticleSvg(article));
        }
      }
    }
    const svg = cachedIllustrationMap.get(id);
    if (!svg) {
      next();
      return;
    }
    res.setHeader('Content-Type', 'image/svg+xml; charset=utf-8');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(svg);
  });

  let viteServer: { close: () => Promise<void> } | null = null;
  if (!IS_PRODUCTION) {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: !disableHmr,
        ...(disableHmr ? { ws: false, watch: null } : {}),
      },
      appType: 'spa',
    });
    viteServer = vite;
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(
      express.static(distDir, {
        maxAge: '1d',
        setHeaders: (res, filePath) => {
          if (filePath.endsWith('.html')) {
            res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
          } else if (filePath.includes('/assets/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
        },
      })
    );
    app.get('/{*splat}', (_req, res) => {
      res.setHeader('Cache-Control', 'public, max-age=0, must-revalidate');
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const httpServer = app.listen(PORT, HOST, () => {
    console.log(`Observatorium Orion server running on http://${HOST}:${PORT}`);
  });

  httpServer.on('error', (err) => {
    console.error('Server listen error:', err);
    process.exit(1);
  });

  const shutdown = async () => {
    httpServer.close(() => {
      process.exit(0);
    });
    if (viteServer) {
      try {
        await viteServer.close();
      } catch {
        // Ignore close errors during shutdown
      }
    }
    setTimeout(() => process.exit(0), 2000).unref();
  };

  process.once('SIGTERM', () => {
    void shutdown();
  });
  process.once('SIGINT', () => {
    void shutdown();
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
