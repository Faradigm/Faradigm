// Build step after `vite build` and the server bundle (see package.json "build"): writes every public page
// to dist/ as real HTML, with its own title, description and canonical link. Search engines, link
// previews and AI crawlers read the page without running JavaScript; visitors still get the app, which
// replaces this HTML once it starts (index.html hides it until then, so nothing flashes before the intro).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import TurndownService from 'turndown';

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
  '/products/electric-utility-trolley-v3', // 21 Nov 2026, the EV Trolley (not in the database)
  // 21 Nov 2026, the six ultracapacitors (not in the database)
  '/products/ultracapacitors/faradigm-24pp-20',
  '/products/ultracapacitors/faradigm-28pp-9-8-p',
  '/products/ultracapacitors/faradigm-100pp-75',
  '/products/ultracapacitors/faradigm-340pp-40',
  '/products/ultracapacitors/kranking-24dg72',
  '/products/ultracapacitors/kranking-le-64',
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
  '/industries/mobility',
  '/industries/defence',
  // Defence's own views (28 Nov 2026)
  '/industries/defence/solutions/cold-starting',
  '/industries/defence/solutions/dc-power-supply',
  '/industries/defence/solutions/onboarding',
  '/industries/defence/solutions/dc-short-battery-backup',
  '/industries/defence/offerings',
  '/industries/defence/our-engineer-sahab',
  '/industries/defence/contact',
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
/** The shell without its canonical link and og:url, both of which name the home page. */
const withoutAddress = (html) => html.replace(/\s*<link rel="canonical" href="[^"]*">/, '').replace(/\s*<meta property="og:url" content="[^"]*">/, '');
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
  // A page kept out of search (the 404 page) names no canonical address of its own (22 Dec 2026)
  if (/noindex/.test(head.robots)) out = withoutAddress(out);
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

/**
 * Markdown for AI agents: each page's text as markdown, at dist/markdown/<route>.md (the home page is index.md).
 * middleware.js answers a page request that asks for `Accept: text/markdown` with this copy instead of the HTML.
 * Only the page's <main> is used (the site's header, menu and footer are left out), without forms, buttons, icons or
 * anything hidden from screen readers.
 */
const turndown = new TurndownService({ headingStyle: 'atx', bulletListMarker: '-', codeBlockStyle: 'fenced', emDelimiter: '*' });
turndown.remove(['script', 'style', 'noscript', 'template', 'svg', 'canvas', 'video', 'iframe', 'form', 'button', 'dialog']);
turndown.addRule('hidden', {
  filter: (node) => node.getAttribute?.('aria-hidden') === 'true' || node.hasAttribute?.('hidden'),
  replacement: () => '',
});
// Links and images with full addresses (the copy is read away from the site); decorative images (no alt) left out
let pageOrigin = '';
const absolute = (href) => { try { return new URL(href, pageOrigin).href; } catch { return href; } };
// A heading drawn letter by letter is hidden from screen readers and named by aria-label: use that name
turndown.addRule('labelledHeading', {
  filter: (node) => /^H[1-6]$/.test(node.nodeName) && node.getAttribute('aria-label'),
  replacement: (content, node) => {
    const label = content.replace(/\s+/g, ' ').trim() || node.getAttribute('aria-label').trim();
    return `\n\n${'#'.repeat(Number(node.nodeName[1]))} ${label}\n\n`;
  },
});
// A link's words in one line, with a space between its parts (a card link holds a heading, a line of text and so on)
const flatText = (node) => {
  if (node.nodeType === 3) return node.nodeValue;
  if (node.nodeType !== 1 || node.getAttribute('aria-hidden') === 'true' || ['SVG', 'svg', 'SCRIPT', 'STYLE'].includes(node.nodeName)) return '';
  return [...node.childNodes].map(flatText).join(' ');
};
turndown.addRule('link', {
  filter: (node) => node.nodeName === 'A' && node.getAttribute('href'),
  replacement: (_, node) => {
    const label = (flatText(node).replace(/\s+/g, ' ').trim() || node.getAttribute('aria-label') || '').replace(/[[\]]/g, '');
    const href = node.getAttribute('href');
    if (!label || href.startsWith('#')) return label;
    return `[${label}](${absolute(href)})`;
  },
});
turndown.addRule('image', {
  filter: 'img',
  replacement: (_, node) => {
    const alt = (node.getAttribute('alt') || '').replace(/[[\]\n]/g, ' ').trim();
    return alt ? `![${alt}](${absolute(node.getAttribute('src') || '')})` : '';
  },
});

const yaml = (s) => JSON.stringify(String(s)); // a JSON string is a valid YAML double-quoted string

/** The page's <main> as markdown. */
function markdownBody(page) {
  pageOrigin = page.head?.url ? new URL(page.head.url).origin : 'https://faradigm.vercel.app';
  const html = inlineBoundaries(page.html);
  const main = html.match(/<main\b[\s\S]*<\/main>/)?.[0] ?? html;
  return turndown.turndown(main).replace(/\n{3,}/g, '\n\n').trim();
}

function toMarkdown(page) {
  const body = markdownBody(page);
  const front = ['---'];
  if (page.head?.title) front.push(`title: ${yaml(page.head.title)}`);
  if (page.head?.description) front.push(`description: ${yaml(page.head.description)}`);
  if (page.head?.url) front.push(`url: ${yaml(page.head.url)}`);
  front.push('---', '');
  return `${front.join('\n')}\n${body}\n`;
}

const shell = fs.readFileSync(path.join(dist, 'index.html'), 'utf8');
// The empty app shell, for an address under /products, /industries/defence or the admin that has no page of its own (a
// product published since the last build, a Defence view; vercel.json). Without index.html's canonical and og:url, which
// name the home page (22 Dec 2026, SEO audit): the app sets the page's own as it starts (lib/seo.js).
fs.writeFileSync(path.join(dist, 'spa.html'), withoutAddress(shell));

const { catalog, live } = await loadCatalog();
const families = [...new Set(catalog.list.map((p) => p.familySlug).filter(Boolean))];
const routes = [
  ...PAGES,
  ...(live ? families.map((f) => `/products/category/${f}`) : []),
  ...(live ? catalog.list.map((p) => `/products/${p.slug}`) : []),
];

let written = 0;
// llms-full.txt (22 Dec 2026, SEO audit): every page that search engines index, as markdown, in one file, for AI
// assistants and answer engines that read a site whole (llms.txt points to it). A page that names another as its
// canonical (/industries, the Defence views) or is kept out of search is left out.
const full = [];
let origin = 'https://faradigm.vercel.app';
// A page that gives no description of its own (the home page) keeps index.html's
const shellDescription = (shell.match(/<meta name="description" content="([^"]*)"/)?.[1] || '').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&amp;/g, '&');
for (const route of routes) {
  const page = await render(route, catalog);
  for (const msg of new Set(page.errors)) console.warn(`[prerender] ${route}: ${msg} (this part is rendered in the browser only)`);
  // /about -> about.html (served at /about by Vercel's cleanUrls and Express's extensions option)
  const file = route === '/' ? path.join(dist, 'index.html') : path.join(dist, `${route.slice(1)}.html`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, fill(shell, page, route));
  const md = path.join(dist, 'markdown', route === '/' ? 'index.md' : `${route.slice(1)}.md`);
  fs.mkdirSync(path.dirname(md), { recursive: true });
  fs.writeFileSync(md, toMarkdown(page));
  const { head } = page;
  if (head && !/noindex/.test(head.robots) && new URL(head.url).pathname === route) {
    origin = new URL(head.url).origin;
    full.push(`# ${head.title}\n\nURL: ${head.url}\n\n> ${head.description || shellDescription}\n\n${markdownBody(page).replace(/^(#{1,5}) /gm, '#$1 ')}`);
  }
  written += 1;
}

// The 404 page (22 Dec 2026, SEO audit): an address with no page used to get the app shell with status 200, the home
// page's title and a canonical link to the home page, so search engines saw it as a copy of the home page (a "soft
// 404"). Vercel now answers such an address with this file and status 404 (vercel.json sends only /products,
// /industries/defence and the admin to the app shell). It is the site's own Not Found page, kept out of search.
const missing = await render('/404', catalog);
fs.writeFileSync(path.join(dist, '404.html'), fill(shell, missing, '/404'));

if (full.length) {
  const intro = `# Faradigm® Ultracapacitors: every page in full\n\n> The text of every page of ${origin} that search engines index, as markdown, one page after another. The site guide with links is ${origin}/llms.txt; each page alone is also served as markdown when asked for with \`Accept: text/markdown\`.\n`;
  fs.writeFileSync(path.join(dist, 'llms-full.txt'), `${[intro, ...full].join('\n\n---\n\n')}\n`);
}
fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`[prerender] ${written} pages written to dist/ (and their markdown copies to dist/markdown/), 404.html, llms-full.txt (${full.length} pages)`);
