import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import fluidPx from './scripts/postcss-fluid-px.js';

// Text files in public/ that carry absolute links; %SITE_URL% (and %SITE_HOST%, the bare domain) in them is filled in
// at build time. The value is the type the dev server sends (vercel.json sets the same on the live site).
const SITE_URL_FILES = {
  'robots.txt': 'text/plain; charset=utf-8',
  'llms.txt': 'text/markdown; charset=utf-8',
  'openapi.json': 'application/vnd.oai.openapi+json',
  '.well-known/api-catalog': 'application/linkset+json',
  '.well-known/ai-catalog.json': 'application/json',
};

// Agent Skills discovery (RFC v0.2.0): one folder per skill under public/.well-known/agent-skills/, each with a SKILL.md
// (frontmatter name + description). The index.json listing them, with each file's sha256 digest, is written by the build.
const SKILLS_DIR = '.well-known/agent-skills';
const SKILLS_SCHEMA = 'https://schemas.agentskills.io/discovery/0.2.0/schema.json';

/** Each skill's SKILL.md (with %SITE_URL% filled), and the index.json describing them. */
function agentSkills(baseDir, fill) {
  const dir = path.join(baseDir, SKILLS_DIR);
  if (!fs.existsSync(dir)) return { files: [], index: null };
  const files = fs.readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(dir, d.name, 'SKILL.md')))
    .map((d) => {
      // Always LF, so the digest is the same whichever system builds it
      const text = fill(fs.readFileSync(path.join(dir, d.name, 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n'));
      const field = (key) => text.match(new RegExp(`^${key}:\\s*(.+)$`, 'm'))?.[1].trim();
      if (field('name') !== d.name) throw new Error(`${SKILLS_DIR}/${d.name}/SKILL.md: frontmatter name must be "${d.name}"`);
      return { name: d.name, rel: `${SKILLS_DIR}/${d.name}/SKILL.md`, text, description: field('description') };
    });
  const index = {
    $schema: SKILLS_SCHEMA,
    skills: files.map((f) => ({
      name: f.name,
      type: 'skill-md',
      description: f.description,
      url: `/${f.rel}`,
      digest: `sha256:${crypto.createHash('sha256').update(f.text, 'utf8').digest('hex')}`,
    })),
  };
  return { files, index: `${JSON.stringify(index, null, 2)}\n` };
}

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
        if (name.startsWith(`${SKILLS_DIR}/`)) {
          const { files, index } = agentSkills(server.config.publicDir, fill);
          if (name === `${SKILLS_DIR}/index.json` && index) {
            res.setHeader('Content-Type', 'application/json');
            return res.end(index);
          }
          const skill = files.find((f) => f.rel === name);
          if (!skill) return next();
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          return res.end(skill.text);
        }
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
      // The skills, filled, and their index (the digests are of exactly the bytes served)
      const { files, index } = agentSkills(outDir, fill);
      for (const f of files) fs.writeFileSync(path.join(outDir, f.rel), f.text);
      if (index) fs.writeFileSync(path.join(outDir, SKILLS_DIR, 'index.json'), index);
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const SITE_URL = (env.VITE_SITE_URL || process.env.VITE_SITE_URL || 'https://faradigm.vercel.app').replace(/\/+$/, '');
  return {
    plugins: [react(), tailwindcss(), siteUrl(SITE_URL)],
    define: { 'import.meta.env.VITE_SITE_URL': JSON.stringify(SITE_URL) },
    css: { postcss: { plugins: [fluidPx()] } },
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
