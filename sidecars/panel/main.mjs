import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { dispatchTool } from '../../src/core.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = resolve(HERE, '..', '..');
const APP_HTML_PATH = join(PLUGIN_ROOT, 'src', 'ui', 'app.html');

async function loadSidecarSdk() {
  try {
    return await import('sidecar_sdk');
  } catch {
    try {
      const resolved = createRequire(import.meta.url).resolve('sidecar_sdk');
      return await import(pathToFileURL(resolved).href);
    } catch {
      const fallback = join(
        homedir(),
        '.gemini',
        'antigravity',
        'lib',
        'node_modules',
        'sidecar_sdk',
        'index.mjs',
      );
      return await import(pathToFileURL(fallback).href);
    }
  }
}

function readAppHtml() {
  return readFileSync(APP_HTML_PATH, 'utf8');
}

if (process.env.ANTIGRAVITY_SIDECAR_WEB_PORT) {
  const { SidecarApp, Response } = await loadSidecarSdk();
  const app = new SidecarApp();

  app.api(
    '/',
    () =>
      new Response(readAppHtml(), {
        contentType: 'text/html; charset=utf-8',
        headers: { 'Cache-Control': 'no-store' },
      }),
    'GET',
  );

  app.api(
    '/api/tool',
    async (data) => {
      const name = String(data?.name || '').trim();
      if (!name) {
        return new Response(JSON.stringify({ ok: false, error: '缺少工具名称' }), {
          status: 400,
          contentType: 'application/json; charset=utf-8',
        });
      }
      try {
        const result = await dispatchTool(name, data?.arguments || {});
        return new Response(JSON.stringify({ ok: true, data: result }), {
          status: 200,
          contentType: 'application/json; charset=utf-8',
        });
      } catch (err) {
        return new Response(
          JSON.stringify({ ok: false, error: err?.message || String(err) }),
          {
            status: 400,
            contentType: 'application/json; charset=utf-8',
          },
        );
      }
    },
    'POST',
  );

  await app.run();
} else {
  const port = Number(process.env.LONGFORM_PORT || 17896);
  const server = createServer((req, res) => {
    const url = new URL(req.url || '/', `http://127.0.0.1:${port}`);
    if (req.method === 'GET' && url.pathname === '/') {
      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'Cache-Control': 'no-store',
      });
      res.end(readAppHtml());
      return;
    }
    if (req.method === 'GET' && url.pathname === '/preload.js') {
      res.writeHead(200, { 'Content-Type': 'application/javascript; charset=utf-8' });
      res.end('// standalone preview');
      return;
    }
    if (req.method === 'POST' && url.pathname === '/api/tool') {
      let body = '';
      req.on('data', (c) => {
        body += c;
      });
      req.on('end', async () => {
        try {
          const parsed = JSON.parse(body || '{}');
          const result = await dispatchTool(parsed.name, parsed.arguments || {});
          res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: true, data: result }));
        } catch (err) {
          res.writeHead(400, { 'Content-Type': 'application/json; charset=utf-8' });
          res.end(JSON.stringify({ ok: false, error: err?.message || String(err) }));
        }
      });
      return;
    }
    res.writeHead(404);
    res.end('Not found');
  });
  server.listen(port, '127.0.0.1', () => {
    console.log(`longform-studio standalone: http://127.0.0.1:${port}`);
  });
}
