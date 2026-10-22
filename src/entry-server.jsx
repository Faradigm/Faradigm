import { prerenderToNodeStream } from 'react-dom/static';
import { StaticRouter } from 'react-router-dom';
import App from './App.jsx';
import { CatalogProvider, fromStatic } from './lib/catalog.js';
import { takeSsrHead } from './lib/seo.js';

export { fromStatic };

/**
 * Build-time only (scripts/prerender.mjs): renders one page to HTML, waiting for its lazy chunk, and
 * returns it with the head that page asked for through useSeo. `catalog` is { status, list }.
 */
export async function render(url, catalog) {
  takeSsrHead();
  // A component that throws is left for the browser to render; the error is reported, not fatal
  const errors = [];
  const { prelude } = await prerenderToNodeStream(
    <StaticRouter location={url}>
      <CatalogProvider initial={catalog}>
        <App />
      </CatalogProvider>
    </StaticRouter>,
    { onError: (err) => { errors.push(err?.message || String(err)); } },
  );
  let html = '';
  for await (const chunk of prelude) html += chunk;
  return { html, head: takeSsrHead(), errors };
}
