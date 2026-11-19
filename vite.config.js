import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Text files in public/ that carry absolute links; %SITE_URL% (and %SITE_HOST%, the bare domain) in them is filled in
// at build time. The value is the type the dev server sends (vercel.json sets the same on the live site).
const SITE_URL_FILES = {
  'robots.txt': 'text/plain; charset=utf-8',
  'llms.txt': 'text/markdown; charset=utf-8',
  'openapi.json': 'application/vnd.oai.openapi+json',
  '.well-known/api-catalog': 'application/linkset+json',
  '.well-known/ai-catalog.json': 'application/json',
};

/**
 * One public address for the whole site. Set VITE_SITE_URL (Vercel → Settings → Environment Variables)
 * to move domains; index.html, robots.txt, llms.txt and the canonical links all follow it.
 */
function siteUrl(url) {
  const fill = (text) => text.replaceAll('%SITE_URL%', url).replaceAll('%SITE_HOST%', new URL(url).host);
  let outDir = 'dist';
  return {
    name: 'faradigm-site-url',
    configResolved(config) { outDir = path.resolve(config.root, config.build.outDir); },
    transformIndexHtml: fill,
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url || '').split('?')[0].slice(1);
        if (!Object.hasOwn(SITE_URL_FILES, name)) return next();
        res.setHeader('Content-Type', SITE_URL_FILES[name]);
        res.end(fill(fs.readFileSync(path.resolve(server.config.publicDir, name), 'utf8')));
      });
    },
    closeBundle() {
      for (const name of Object.keys(SITE_URL_FILES)) {
        const file = path.join(outDir, name);
        if (fs.existsSync(file)) fs.writeFileSync(file, fill(fs.readFileSync(file, 'utf8')));
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const SITE_URL = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || 'https://faradigm.vercel.app').replace(/\/+$/, '');
  return {
    plugins: [react(), tailwindcss(), siteUrl(SITE_URL)],
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(SITE_URL) },
    server: {
      port: 5173,
      proxy: {
        '/api': { target: process.env.API_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true },
        '/uploads': { target: process.env.API_PROXY_TARGET || 'http://localhost:5000', changeOrigin: true },
      },
    },
    build: { sourcemap: false },
  };
});
