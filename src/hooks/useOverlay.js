import { useEffect } from 'react';

let open = 0; // how many menus and pop-ups are open now

/**
 * Call with true while a menu or pop-up covers the page (31 Dec 2026: the phone menu, the module pop-up, the shortlist).
 * It marks <html> with .overlay-open, which hides what floats over the page (Back to top, the CEO character, the
 * enquiry bar: index.css), and on phones and tablets it holds the page still behind it. The lock goes on <html>: it
 * clips its own sideways overflow, so the browser ignores one set on <body>.
 */
export default function useOverlay(active) {
  useEffect(() => {
    if (!active) return undefined;
    const root = document.documentElement;
    open += 1;
    root.classList.add('overlay-open');
    return () => {
      open -= 1;
      if (!open) root.classList.remove('overlay-open');
    };
  }, [active]);
}
