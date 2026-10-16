import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';

// Was this page load a refresh (reload button, F5, pull-to-refresh)? Checked once, for the first render only.
const isReload = () => performance.getEntriesByType?.('navigation')?.[0]?.type === 'reload';
let firstRender = true;

/**
 * On navigation: jump to the top of the new page, or, when the link has a #hash, scroll to
 * that element once it has rendered (retrying briefly, since the page may still be mounting).
 * A refresh always starts at the top: a leftover #section from an earlier menu click is dropped
 * from the address, so the page doesn't jump back to the middle every time it is reloaded.
 */
export default function ScrollManager() {
  const { pathname, search, hash } = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const refreshed = firstRender && isReload();
    firstRender = false;
    if (refreshed && hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      navigate({ pathname, search }, { replace: true }); // same page, without the #section
      return undefined;
    }
    if (!hash) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      return undefined;
    }
    const id = decodeURIComponent(hash.slice(1));
    let tries = 0;
    let checks = 0;
    let timer;
    // Images and sections above the target can still be loading while the smooth scroll runs, which
    // pushes the target down and leaves it short. Re-check a few times and correct if it moved.
    const settle = () => {
      const el = document.getElementById(id);
      if (!el || checks++ >= 6) return;
      const off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0);
      if (Math.abs(off) > 24) el.scrollIntoView({ behavior: checks < 2 ? 'smooth' : 'instant', block: 'start' });
      timer = setTimeout(settle, 350);
    };
    const seek = () => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        timer = setTimeout(settle, 700);
      } else if (tries++ < 60) timer = setTimeout(seek, 50);
    };
    seek();
    // A user scroll (wheel, touch, keys) stops the corrections so the page never fights them
    const stop = () => { checks = Infinity; };
    window.addEventListener('wheel', stop, { passive: true, once: true });
    window.addEventListener('touchstart', stop, { passive: true, once: true });
    window.addEventListener('keydown', stop, { once: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('wheel', stop);
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('keydown', stop);
    };
  }, [pathname, hash]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
