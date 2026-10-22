import { StrictMode, useLayoutEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './App.jsx';
import { CatalogProvider } from './lib/catalog.js';

// The browser normally puts you back where you were when you refresh. We always start a refreshed
// page from the top instead (ScrollManager does the scrolling), so turn the browser's own restore off.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

const container = document.getElementById('root');

// The build pre-renders each page into #root for search engines (scripts/prerender.mjs); index.html keeps
// that copy hidden. React replaces it on its first commit, and only then is #root shown again.
function Shown({ children }) {
  useLayoutEffect(() => container.removeAttribute('data-prerendered'), []);
  return children;
}

createRoot(container).render(
  <StrictMode>
    <Shown>
      <BrowserRouter>
        <CatalogProvider>
          <App />
        </CatalogProvider>
      </BrowserRouter>
    </Shown>
  </StrictMode>,
);
