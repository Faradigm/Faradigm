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

/** The head values for one page: title, description (about 160 characters at most), canonical URL and robots. */
function headFor({ title, description, fullTitle, noindex }, pathname) {
  return {
    title: fullTitle || (title ? `${title} | ${SITE}` : SITE),
    // At build time there is no index.html to read the default from; scripts/prerender.mjs keeps the shell's own
    description: clamp(description || DEFAULT_DESCRIPTION),
    url: `${import.meta.env.VITE_SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`,
    robots: noindex ? 'noindex, follow' : 'index, follow',
  };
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
export default function useSeo({ title, description, fullTitle, noindex = false } = {}) {
  const { pathname } = useLocation();
  if (!isBrowser) ssrHead = headFor({ title, description, fullTitle, noindex }, pathname);
  useEffect(() => {
    const head = headFor({ title, description, fullTitle, noindex }, pathname);
    document.title = head.title;
    setMeta('name', 'description', head.description);
    setMeta('property', 'og:title', head.title);
    setMeta('property', 'og:description', head.description);
    setMeta('property', 'og:url', head.url);
    setMeta('name', 'twitter:title', head.title);
    setMeta('name', 'twitter:description', head.description);
    setCanonical(head.url);
    setMeta('name', 'robots', head.robots);
  }, [title, description, fullTitle, noindex, pathname]);
}
