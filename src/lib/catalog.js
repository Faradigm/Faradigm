import { createContext, createElement, useContext, useEffect, useMemo, useState } from 'react';
import { fetchProducts } from './api.js';

// ---- pure helpers (work on one product) ---------------------------------------------------------
/**
 * Cloudinary images are delivered resized and re-encoded on the fly (f_auto = WebP/AVIF where the browser
 * supports it, q_auto = smart compression, w_ = at most this many pixels wide). c_limit (17 Nov 2026) stops
 * Cloudinary from enlarging a smaller original up to w_, which only made the file bigger. Other URLs pass through.
 */
export const optimize = (url, width) =>
  url && url.startsWith('https://res.cloudinary.com/') ? url.replace('/image/upload/', `/image/upload/f_auto,q_auto${width ? `,c_limit,w_${width}` : ''}/`) : url;

// Product videos: the compressed MP4 and poster frame Cloudinary builds at upload. These transformation
// strings must match VIDEO_TRANSFORM / POSTER_TRANSFORM in server/src/lib/uploads.js, so the ready-made copy is served.
const VIDEO_T = 'ac_aac,c_limit,h_1920,q_auto:good,vc_h264,w_1920';
const POSTER_T = 'c_limit,h_1280,q_auto,so_0,w_1280';
const cloudVideo = (url, t, ext) => (url && url.startsWith('https://res.cloudinary.com/') ? url.replace('/video/upload/', `/video/upload/${t}/`).replace(/\.\w+$/, ext) : '');
export const videoUrl = (url) => cloudVideo(url, VIDEO_T, '.mp4');
export const posterUrl = (url) => cloudVideo(url, POSTER_T, '.jpg');

// Bundled photos (public/products/) ship a 640px copy in card/ for anything that asks for 640px or less.
// PHOTO_V goes on their address: the logo-free photos (4 Nov 2026) kept the old file names, and browsers keep a photo
// for up to a week, so without it a returning visitor still saw the old photo with the logo. Raise it whenever the
// bundled photos are replaced again.
const PHOTO_V = 3; // 3: BESS cabinet photos cut out of their sky backdrop (5 Nov 2026)
export const photoUrl = (p, width) => {
  const url = p.image || `/products/${p.slug}.webp`;
  const bundled = url.match(/^\/products\/([\w-]+\.webp)$/);
  if (!bundled) return optimize(url, width);
  return `${width && width <= 640 ? `/products/card/${bundled[1]}` : url}?v=${PHOTO_V}`;
};
export const curvesUrl = (p, width) => optimize(p.curves || '', width);

// The detail page's photo (1100 asks for the full-size file); cards ask for 640.
export const DETAIL_W = 1100;
export const CARD_W = 640;

/** Starts downloading an image now, so it is already in the browser cache when an <img> asks for it. */
const warmed = new Map();
export const warmImage = (src) => {
  if (!src || warmed.has(src)) return;
  const img = new Image();
  img.decoding = 'async';
  img.src = src;
  warmed.set(src, img);
};
/** True once a warmed image has fully downloaded (so it can be shown without a placeholder). */
export const isWarm = (src) => !!warmed.get(src)?.complete && warmed.get(src).naturalWidth > 0;

/** "60KW@1500V EV DC Charging Power Module" -> "60KW@1500V" (empty when the line has no such prefix) */
export const powerTag = (p) => {
  const tag = ((p.sub || '').match(/^\d+(\.\d+)?\s?KW(@[\w/]+)?/i)?.[0] || '').replace(/\s/g, '');
  return tag.length > 12 ? tag.split('@')[0] : tag; // long dual-voltage tags shrink to just the power
};

/** The first few headline figures from a product's spec table, for the summary strip. */
const FACTS = [/^(rated |output )?power$/i, /^dimensions?$/i, /^weight$/i, /^(peak )?efficiency/i, /^cooling (method|mode)$/i];
export function quickFacts(p) {
  const rows = p.specs.flatMap((s) => s.rows);
  return FACTS.map((re) => rows.find(([k]) => re.test(k))).filter(Boolean).slice(0, 4);
}

/** A spec table that still has the default two headings is shown as plain label/value rows. */
export const isPlainSpec = (s) => !s.columns || (s.columns.length === 2 && s.columns[0] === 'Parameter' && s.columns[1] === 'Value');

// ---- building the catalogue from a flat product list -------------------------------------------
// The bundled catalogue (~110 KB) is only needed when the API is unreachable, so it is fetched on demand
export const fromStatic = async () => {
  const [{ categories: staticCategories, products: staticProducts }, { default: offering }] = await Promise.all([import('../data/catalog.js'), import('../data/offering.json')]);
  const cardOf = new Map(offering.pcs.map((o) => [o.slug, o.offering]));
  const list = staticProducts.map((p, i) => {
    const fam = staticCategories.find((c) => c.slug === p.family);
    const grp = fam.groups.find((g) => g.slug === p.group);
    return {
      ...p, order: i, familySlug: fam.slug, familyTitle: fam.title, groupSlug: grp.slug, groupTitle: grp.title, groupBlurb: grp.blurb,
      image: `/products/${p.slug}.webp`, curves: p.hasCurves ? `/products/${p.slug}-curves.webp` : '', description: '', offering: cardOf.get(p.slug),
    };
  });
  return [...list, ...[...offering.bess, ...(offering.uc || [])].map((b, i) => ({ ...b, order: list.length + i }))];
};

/** Families -> groups -> model slugs, in first-seen order (the products arrive sorted by `order`). */
export function buildCatalog(list) {
  const products = list.map((p) => ({ description: '', curves: '', catalog: '', advantages: [], features: [], specs: [], ...p, family: p.familySlug, group: p.groupSlug }));
  const categories = [];
  for (const p of products) {
    let fam = categories.find((c) => c.slug === p.familySlug);
    if (!fam) categories.push((fam = { slug: p.familySlug, title: p.familyTitle, blurb: '', groups: [] }));
    let grp = fam.groups.find((g) => g.slug === p.groupSlug);
    if (!grp) fam.groups.push((grp = { slug: p.groupSlug, title: p.groupTitle, blurb: p.groupBlurb || '', models: [] }));
    grp.models.push(p.slug);
    if (!grp.blurb && p.groupBlurb) grp.blurb = p.groupBlurb;
  }
  categories.forEach((c) => { c.blurb = c.groups.map((g) => g.blurb).filter(Boolean).join('; '); });
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return {
    products,
    categories,
    productBySlug: (slug) => bySlug.get(slug),
    categoryBySlug: (slug) => categories.find((c) => c.slug === slug),
    familyOf: (p) => categories.find((c) => c.slug === p.familySlug),
    groupOf: (p) => categories.find((c) => c.slug === p.familySlug)?.groups.find((g) => g.slug === p.groupSlug),
    modelsOf: (group) => group.models.map((m) => bySlug.get(m)).filter(Boolean),
  };
}

// ---- context: the live catalogue -----------------------------------------------------------------
// status: 'loading' (nothing shown yet, so unpublished products can never flash), 'cached' (the last API
// list from this browser, shown while the fresh one loads), 'ready' (from the API),
// or 'fallback' (API unreachable: the bundled catalogue is shown so the site still works).
const CatalogContext = createContext(buildCatalog([]));
const CatalogStatus = createContext('loading');

// The last list the API returned. A returning visitor sees it at once while the fresh copy loads,
// so products no longer wait on the API round trip; the fresh copy replaces it a moment later.
const CACHE_KEY = 'faradigm:catalog:v2'; // v2 (5 Nov 2026): drops lists saved before Power-Bank 50K/120HB was deleted
const readCache = () => {
  try {
    const list = JSON.parse(localStorage.getItem(CACHE_KEY));
    return Array.isArray(list) && list.length ? list : null;
  } catch {
    return null;
  }
};
const writeCache = (list) => {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify(list));
  } catch {
    // storage full or blocked: the site still works, just without the instant start
  }
};

// Started when this module loads rather than after the first render, to win back the mount time
let firstRequest = fetchProducts();

// Opened straight on a product page (a shared link, a phone coming back): the photo would otherwise wait
// for the page chunk and the product list. Fetch it alongside them: the exact URL when this browser has
// the list cached, else the bundled file every slug ships with.
{
  const slug = typeof location !== 'undefined' && location.pathname.match(/^\/products\/(?!category\/)([\w-]+)\/?$/)?.[1];
  if (slug) {
    const p = readCache()?.find((x) => x.slug === slug);
    warmImage(p ? photoUrl(p, DETAIL_W) : `/products/${slug}.webp`);
  }
}
firstRequest.catch(() => {}); // handled in the provider; this only stops an "unhandled rejection" warning

// `initial` is only passed when pre-rendering at build time: the product list to render the pages with.
export function CatalogProvider({ children, initial }) {
  const [state, setState] = useState(() => {
    if (initial) return { status: initial.status, list: initial.list };
    const cached = readCache();
    return cached ? { status: 'cached', list: cached } : { status: 'loading', list: [] };
  });

  useEffect(() => {
    let alive = true;
    let last = 0;
    const load = () => {
      last = Date.now();
      const request = firstRequest || fetchProducts();
      firstRequest = null;
      request
        .then((items) => {
          writeCache(items);
          if (alive) setState({ status: 'ready', list: items });
        })
        .catch(async () => {
          const list = await fromStatic().catch(() => []); // offline too: nothing to show
          if (alive) setState((s) => (s.status === 'ready' || s.status === 'cached' ? s : { status: 'fallback', list }));
        });
    };
    load();
    // Pick up admin changes when the visitor returns to the tab
    const onVisible = () => document.visibilityState === 'visible' && Date.now() - last > 30000 && load();
    document.addEventListener('visibilitychange', onVisible);
    return () => { alive = false; document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  const catalog = useMemo(() => buildCatalog(state.list), [state.list]);
  return createElement(CatalogStatus.Provider, { value: state.status }, createElement(CatalogContext.Provider, { value: catalog }, children));
}

export const useCatalog = () => useContext(CatalogContext);
export const useCatalogStatus = () => useContext(CatalogStatus);
