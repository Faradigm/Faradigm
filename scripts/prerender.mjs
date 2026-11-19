// Build step after `vite build` and the server bundle (see package.json "build"): writes every public page
// to dist/ as real HTML, with its own title, description and canonical link. Search engines, link
// previews and AI crawlers read the page without running JavaScript; visitors still get the app, which
// replaces this HTML once it starts (index.html hides it until then, so nothing flashes before the intro).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

// React's production server build (the server bundle is loaded below, after this is set)
process.env.NODE_ENV ??= 'production';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const ssrDir = path.join(root, 'dist-ssr');
// Where the build reads the published product list. vercel.json forwards the site's /api here too.
const API = (process.env.PRERENDER_API_URL || 'https://faradigm-backend-production.up.railway.app').replace(/\/+$/, '');

// The site's fixed pages (keep in step with server/src/routes/sitemap.js)
const PAGES = [
  '/',
  '/products',
  '/products/faradigm-ultracapacitors',
  '/products/oem-ultracapacitors',
  // The Power Conversion collections in the Products menu (src/data/powerConversion.js)
  '/products/category/ac-dc-charging-modules',
  '/products/category/dc-dc-charging-modules',
  '/products/category/bidirectional-power-modules',
  '/industries',
  // Each industry range's own page (17 Nov 2026)
  '/industries/c-and-i',
  '/industries/ev',
  '/industries/data-centers',
  '/work/mil-grade-ultracapacitors',
  '/work/project-uplift',
  '/about',
  '/contact',
  '/privacy-policy',
  '/terms-of-service',
];

const { render, fromStatic } = await import(pathToFileURL(path.join(ssrDir, 'entry-server.js')).href);

/** The published products from the live API; the bundled catalogue (list pages only) if it can't be reached. */
async function loadCatalog() {
  try {
    const res = await fetch(`${API}/api/products`, { signal: AbortSignal.timeout(15000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const { items } = await res.json();
    if (!Array.isArray(items) || !items.length) throw new Error('empty product list');
    return { catalog: { status: 'ready', list: items }, live: true };
  } catch (err) {
    console.warn(`[prerender] product API unreachable (${err.message}); using the bundled catalogue, no product pages`);
    return { catalog: { status: 'fallback', list: await fromStatic() }, live: false };
  }
}

const attr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const text = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

/** Puts the page's head values and its HTML into the built index.html. */
function fill(shell, { html, head }, route) {
  // data-early: on phones the home page is shown as soon as it arrives, before the app starts (index.html). Only the
  // home page: it is in the main bundle and needs no product data, so the app's first render matches this HTML. The
  // other pages first render a loading skeleton, which would flash between this HTML and the page.
  const early = route === '/' ? ' data-early' : '';
  let out = shell.replace('<div id="root"></div>', `<div id="root" data-prerendered${early}>${inlineBoundaries(html)}</div>`);
  if (!head) return out;
  const meta = (key, value) => {
    const re = new RegExp(`(<meta (?:name|property)="${key}" content=")[^"]*(")`);
    out = out.replace(re, `$1${attr(value)}$2`);
  };
  out = out.replace(/<title>[^<]*<\/title>/, `<title>${text(head.title)}</title>`);
  if (head.description) {
    meta('description', head.description);
    meta('og:description', head.description);
    meta('twitter:description', head.description);
  }
  meta('og:title', head.title);
  meta('twitter:title', head.title);
  meta('og:url', head.url);
  meta('robots', head.robots);
  out = out.replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${attr(head.url)}$2`);
  // The page's own share image (a product's photo), else index.html's
  if (head.image) {
    meta('og:image', head.image);
    meta('twitter:image', head.image);
    // index.html's size and alt describe its own image, not this one
    out = out.replace(/\s*<meta property="og:image:(?:width|height|alt)" content="[^"]*">/g, '');
  }
  // The page's structured data (src/lib/seo.js): breadcrumb, the page, and a Product or ItemList where there is one
  if (head.ld) out = out.replace('</head>', () => `<script type="application/ld+json" id="page-ld">${head.ld}</script>
</head>`);
  return out;
}

/**
 * React writes a large finished Suspense boundary "outlined": the page skeleton (the fallback) in place, the real
 * page in a hidden div after it, and an inline script that swaps them. The site's Content-Security-Policy
 * (script-src 'self') blocks inline scripts, and the real page should be in place for crawlers anyway, so the
 * swap is done here: each boundary's fallback is replaced with its content and the inline scripts are dropped.
 */
function inlineBoundaries(html) {
  const pairs = [...html.matchAll(/\$RC\("(B:\d+)","(S:\d+)"\)/g)].map((m) => [m[1], m[2]]);
  let out = html;
  for (const [b, sId] of pairs) {
    // The hidden content: <div hidden id="S:n"> ... its matching </div>
    const open = out.indexOf(`<div hidden id="${sId}">`);
    if (open < 0) continue;
    const from = open + `<div hidden id="${sId}">`.length;
    const tags = /<div\b|<\/div>/g;
    tags.lastIndex = from;
    let depth = 1;
    let t;
    while ((t = tags.exec(out)) && (t[0] === '</div>' ? --depth : ++depth));
    if (!t) continue;
    const content = out.slice(from, t.index);
    out = out.slice(0, open) + out.slice(t.index + '</div>'.length);
    // The boundary: <!--$?--><template id="B:n"></template> fallback <!--/$--> (nested boundaries counted)
    const head = `<!--$?--><template id="${b}"></template>`;
    const start = out.indexOf(head);
    if (start < 0) continue;
    const marks = /<!--\$[?!]?-->|<!--\/\$-->/g;
    marks.lastIndex = start + head.length;
    depth = 1;
    while ((t = marks.exec(out)) && (t[0] === '<!--/$-->' ? --depth : ++depth));
    if (!t) continue;
    out = `${out.slice(0, start)}<!--$-->${content}${out.slice(t.index)}`;
  }
  return out.replace(/<script>[\s\S]*?<\/script>/g, '');
}

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// The empty app shell, for any address that has no page of its own (new products, the admin, 404s)
fs.writeFileSync(path.join(dist, 'spa.html'), shell);

const { catalog, live } = await loadCatalog();
const families = [...new Set(catalog.list.map((p) => p.familySlug).filter(Boolean))];
const routes = [
  ...PAGES,
  ...(live ? families.map((f) => `/products/category/${f}`) : []),
  ...(live ? catalog.list.map((p) => `/products/${p.slug}`) : []),
];

let written = 0;
for (const route of routes) {
  const page = await render(route, catalog);
  for (const msg of new Set(page.errors)) console.warn(`[prerender] ${route}: ${msg} (this part is rendered in the browser only)`);
  // /about -> about.html (served at /about by Vercel's cleanUrls and Express's extensions option)
  const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, `${route.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, fill(shell, page, route));
  written += 1;
}
fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`[prerender] ${written} pages written to dist/`);
