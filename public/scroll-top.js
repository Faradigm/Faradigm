// Runs first, before the page and the app: a refresh always starts at the top. Without this the browser can jump back
// to where you were before the app (which also sets this, in main.jsx) has loaded. A separate file, not inline, because
// the site's Content-Security-Policy only allows scripts from the site itself. ScrollManager still handles #links.
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (!location.hash) {
  var nav = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
  if (nav && nav.type === 'reload') addEventListener('load', function () { scrollTo(0, 0); });
}
