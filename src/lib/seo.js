import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

const SITE = 'Faradigm® Ultracapacitors';
// index.html's description, restored on pages that don't give their own
const DEFAULT_DESCRIPTION =
  typeof document !== 'undefined' ? document.querySelector('meta[name="description"]')?.content || '' : '';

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

/**
 * Per-page SEO for the single-page app: title, meta description, canonical URL and the Open Graph /
 * Twitter tags that search engines and link previews read. `title` is the page's own name; the site
 * name is appended. The canonical is the path without query or hash, so ?product= links don't compete.
 */
export default function useSeo({ title, description, fullTitle, noindex = false } = {}) {
  const { pathname } = useLocation();
  useEffect(() => {
    const t = fullTitle || (title ? `${title} | ${SITE}` : SITE);
    const d = (description || DEFAULT_DESCRIPTION).replace(/\s+/g, ' ').trim().slice(0, 300);
    const url = `${import.meta.env.VITE_SITE_URL}${pathname === '/' ? '/' : pathname.replace(/\/+$/, '')}`;
    document.title = t;
    setMeta('name', 'description', d);
    setMeta('property', 'og:title', t);
    setMeta('property', 'og:description', d);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', t);
    setMeta('name', 'twitter:description', d);
    setCanonical(url);
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow');
  }, [title, description, fullTitle, noindex, pathname]);
}
