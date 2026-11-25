import { fetchProducts } from './api.js';

// WebMCP (https://github.com/webmachinelearning/webmcp): tools an AI agent working in the visitor's browser can call
// instead of reading and clicking the page. Only in browsers that support it (document.modelContext, or
// navigator.modelContext in Chrome's early preview); elsewhere this does nothing. Everything here is read-only apart
// from moving to another page of the site. Sending an enquiry is left to the Contact form, which the visitor sends.

// The pages an agent may open (keep in step with the public routes in scripts/prerender.mjs)
const PAGES = {
  home: '/',
  offerings: '/products',
  bess: '/products?type=bess',
  'power-converters': '/products?type=pcs',
  ultracapacitors: '/products?type=uc',
  flywheel: '/products?type=fw',
  industries: '/industries',
  'c-and-i': '/industries/c-and-i',
  ev: '/industries/ev',
  'data-centers': '/industries/data-centers',
  mobility: '/industries/mobility',
  defence: '/industries/defence',
  about: '/about',
  contact: '/contact',
};

const text = (value) => ({ content: [{ type: 'text', text: typeof value === 'string' ? value : JSON.stringify(value, null, 2) }] });
const pageUrl = (slug) => `${window.location.origin}/products/${slug}`;

let catalog; // fetched once per visit, on the first call
const products = () => (catalog ??= fetchProducts().catch((err) => { catalog = undefined; throw err; }));

const words = (s) => String(s || '').toLowerCase();

function tools(navigate) {
  return [
    {
      name: 'search_products',
      description: 'Search Faradigm® products (C&I battery energy storage, EV charging power converters, ultracapacitor modules) by words such as a model, rating, voltage or application. Returns matching models with their one-line rating and page link.',
      inputSchema: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Words to look for, e.g. "60 kW 1500 V", "bidirectional", "ultracapacitor module". Leave empty to list every product.' },
          limit: { type: 'integer', minimum: 1, maximum: 50, description: 'Most results to return (default 10).' },
        },
      },
      annotations: { readOnlyHint: true },
      async execute({ query = '', limit = 10 } = {}) {
        const terms = words(query).split(/\s+/).filter(Boolean);
        const found = (await products()).filter((p) => {
          const hay = words([p.model, p.sub, p.description, p.familyTitle, p.groupTitle, ...(p.features || [])].join(' '));
          return terms.every((t) => hay.includes(t));
        });
        const max = Math.min(Math.max(Number(limit) || 10, 1), 50);
        return text({
          total: found.length,
          products: found.slice(0, max).map((p) => ({ slug: p.slug, model: p.model, rating: p.sub, range: p.groupTitle, family: p.familyTitle, url: pageUrl(p.slug) })),
        });
      },
    },
    {
      name: 'get_product',
      description: 'Full details of one Faradigm® product: description, features, advantages and specification tables. Use a slug from search_products.',
      inputSchema: {
        type: 'object',
        properties: { slug: { type: 'string', description: 'The product slug, e.g. from search_products.' } },
        required: ['slug'],
      },
      annotations: { readOnlyHint: true },
      async execute({ slug } = {}) {
        const p = (await products()).find((x) => x.slug === slug);
        if (!p) return text(`No product with the slug "${slug}". Use search_products to find one.`);
        return text({
          model: p.model, rating: p.sub, range: p.groupTitle, family: p.familyTitle, description: p.description,
          features: p.features, advantages: p.advantages, specs: p.specs, url: pageUrl(p.slug),
        });
      },
    },
    {
      name: 'open_page',
      description: 'Open a page of the Faradigm® website in this tab, e.g. a product range, an industry or the Contact page (to send an enquiry, which the visitor submits themselves).',
      inputSchema: {
        type: 'object',
        properties: { page: { type: 'string', enum: Object.keys(PAGES), description: 'Which page to open.' } },
        required: ['page'],
      },
      async execute({ page } = {}) {
        const to = PAGES[page];
        if (!to) return text(`Unknown page "${page}". Choose one of: ${Object.keys(PAGES).join(', ')}.`);
        navigate(to);
        return text(`Opened ${window.location.origin}${to}`);
      },
    },
  ];
}

/** Registers the tools; returns a function that removes them again. */
export function registerAgentTools(navigate) {
  if (typeof window === 'undefined') return () => {};
  const mc = document.modelContext || navigator.modelContext;
  if (!mc || typeof mc.registerTool !== 'function') return () => {};
  const stop = new AbortController();
  const handles = [];
  for (const tool of tools(navigate)) {
    try {
      const out = mc.registerTool(tool, { signal: stop.signal });
      if (out && typeof out.catch === 'function') out.catch(() => {}); // the spec's version returns a promise
      else if (out && typeof out.unregister === 'function') handles.push(out); // Chrome's early preview
    } catch {
      // not allowed here (e.g. a cross-origin frame), or already registered
    }
  }
  return () => {
    stop.abort();
    for (const h of handles) { try { h.unregister(); } catch { /* already gone */ } }
    if (typeof mc.unregisterTool === 'function') for (const t of tools(navigate)) { try { mc.unregisterTool(t.name); } catch { /* not registered */ } }
  };
}
