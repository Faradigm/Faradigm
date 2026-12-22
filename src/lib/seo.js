import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

// The suffix on every page title (the company name stays in index.html's og:site_name and structured data)
const SITE = 'Faradigm®';
const isBrowser = typeof document !== 'undefined';
// index.html's description, restored on pages that don't give their own
const DEFAULT_DESCRIPTION = isBrowser ? document.querySelector('meta[name="description"]')?.content || '' : '';

function setMeta(attr, key, value) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]');
  if (!el) {
    el = document.createElement('link');
    el.rel = 'canonical';
    document.head.appendChild(el);
  }
  el.href = href;
}

// Search results show about 160 characters of a description: longer ones are cut at a word, with an ellipsis
const MAX_DESC = 160;
const clamp = (text) => {
  const t = text.replace(/\s+/g, ' ').trim();
  if (t.length <= MAX_DESC) return t;
  const cut = t.slice(0, MAX_DESC - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:.–-]+$/, '')}…`;
};

const ORIGIN = import.meta.env.VITE_SITE_URL || '';
// The Organization in index.html's structured data; every page's graph points at it instead of repeating it
export const ORG = { '@id': `${ORIGIN}/#organization` };
const absolute = (src) => (src && src.startsWith('/') ? `${ORIGIN}${src}` : src);

/**
 * A product page's Product (schema.org), for pages whose product isn't in the admin's database (22 Dec 2026, SEO
 * audit: the six ultracapacitors and the EV Trolley had a page type only, while the database products carry a
 * Product). Only what the page itself shows: its name, description, photo and key figures, sold under the
 * FaraDigm® brand, as pages/ProductCatalog.jsx productSchema does. No price, maker or country: the page has none.
 */
export const productLd = ({ path, name, category, description, image, facts = [] }) => ({
  '@type': 'Product',
  '@id': `${ORIGIN}${path}#product`,
  name,
  category,
  description: description.replace(/\s+/g, ' ').trim(),
  ...(image ? { image: absolute(image) } : {}),
  url: `${ORIGIN}${path}`,
  brand: { '@type': 'Brand', name: 'Faradigm®' },
  additionalProperty: facts.map(([n, value]) => ({ '@type': 'PropertyValue', name: n, value: String(value) })),
});

// The breadcrumb parent of a page: product, category and case study pages sit under the Offerings page, and each
// industry range (/industries/ev) under Industries, and Defence's own views (/industries/defence/offerings) under
// Industries, then Defence. Returns the trail between Home and the page.
const parentsOf = (pathname) => {
  if (/^\/(products|work)\/./.test(pathname)) return [{ name: 'Offerings', path: '/products' }];
  if (/^\/industries\/defence\/./.test(pathname)) return [{ name: 'Industries', path: '/industries' }, { name: 'Defence', path: '/industries/defence' }];
  if (/^\/industries\/./.test(pathname)) return [{ name: 'Industries', path: '/industries' }];
  return [];
};

/**
 * The page's structured data (schema.org JSON-LD): a breadcrumb trail on every page but the home page, the
 * WebPage itself, and whatever the page adds (`schema`: a Product, an ItemList...). Returned as one @graph.
 */
function graphFor({ name, description, url, image, schema }, pathname) {
  const graph = [];
  if (pathname !== '/') {
    // A parent that is the canonical page itself is left out (a Defence view names /industries/defence as canonical)
    const trail = [{ name: 'Home', path: '/' }, ...parentsOf(pathname).filter((c) => `${ORIGIN}${c.path}` !== url), { name, path: null }];
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: trail.map((c, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: c.name,
        item: c.path ? `${ORIGIN}${c.path === '/' ? '/' : c.path}` : url,
      })),
    });
  }
  graph.push({
    '@type': schema?.pageType || 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name,
    description,
    inLanguage: 'en-IN',
    isPartOf: { '@id': `${ORIGIN}/#website` },
    about: ORG,
    ...(image ? { primaryImageOfPage: { '@type': 'ImageObject', url: image } } : {}),
    ...(pathname !== '/' ? { breadcrumb: { '@id': `${url}#breadcrumb` } } : {}),
  });
  for (const item of schema?.items || []) graph.push(item);
  return { '@context': 'https://schema.org', '@graph': graph };
}

/**
 * The head values for one page: title, description (about 160 characters at most), canonical URL, robots,
 * the share image (link previews) and the structured data.
 */
function headFor({ title, description, fullTitle, noindex, image, crumb, schema, canonical }, pathname) {
  const head = {
    title: fullTitle || (title ? `${title} | ${SITE}` : SITE),
    // At build time there is no index.html to read the default from; scripts/prerender.mjs keeps the shell's own
    description: clamp(description || DEFAULT_DESCRIPTION),
    // `canonical`: a page that repeats another one names it (/industries shows the C&I page, so it points there)
    url: `${ORIGIN}${canonical || (pathname === '/' ? '/' : pathname.replace(/\/+$/, ''))}`,
    robots: noindex ? 'noindex, follow' : 'index, follow',
    image: absolute(image) || null,
  };
  // The breadcrumb name: `crumb`, else the title up to its colon ("Industries: C&I ..." -> "Industries")
  const name = crumb || (title || '').split(':')[0].trim() || SITE;
  if (!noindex) head.ld = JSON.stringify(graphFor({ name, description: head.description, url: head.url, image: head.image, schema }, pathname)).replace(/</g, '\\u003c');
  return head;
}

// The share image in index.html, restored on pages that don't give their own
const DEFAULT_IMAGE = isBrowser ? document.querySelector('meta[property="og:image"]')?.content || '' : '';

function setLd(json) {
  let el = document.getElementById('page-ld');
  if (!json) return el?.remove();
  if (!el) {
    el = document.createElement('script');
    el.type = 'application/ld+json';
    el.id = 'page-ld';
    document.head.appendChild(el);
  }
  el.textContent = json;
}

// Pre-rendering (scripts/prerender.mjs) runs no effects, so the page's head is recorded during render instead
let ssrHead = null;
export const takeSsrHead = () => {
  const head = ssrHead;
  ssrHead = null;
  return head;
};

/**
 * Per-page SEO for the single-page app: title, meta description, canonical URL and the Open Graph /
 * Twitter tags that search engines and link previews read. `title` is the page's own name; the site
 * name is appended. The canonical is the path without query or hash, so ?product= links don't compete.
 */
export default function useSeo({ title, description, fullTitle, noindex = false, image, crumb, schema, canonical } = {}) {
  const { pathname } = useLocation();
  const options = { title, description, fullTitle, noindex, image, crumb, schema, canonical };
  if (!isBrowser) ssrHead = headFor(options, pathname);
  const key = JSON.stringify(options);
  useEffect(() => {
    const head = headFor(options, pathname);
    document.title = head.title;
    setMeta('name', 'description', head.description);
    setMeta('property', 'og:title', head.title);
    setMeta('property', 'og:description', head.description);
    setMeta('property', 'og:url', head.url);
    setMeta('name', 'twitter:title', head.title);
    setMeta('name', 'twitter:description', head.description);
    setCanonical(head.url);
    setMeta('name', 'robots', head.robots);
    setMeta('property', 'og:image', head.image || DEFAULT_IMAGE);
    setMeta('name', 'twitter:image', head.image || DEFAULT_IMAGE);
    setLd(head.ld);
    // `key` stands for every option (schema is an object, rebuilt on each render)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, pathname]);
}
