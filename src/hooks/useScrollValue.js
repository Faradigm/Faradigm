import { useEffect, useState } from 'react';

/**
 * Subscribes to scroll/resize and keeps `select()` in state. Because state only changes when
 * the selected value does, a boolean or rounded-percent selector re-renders rarely.
 * `select` must be a stable (module-level) function.
 */
export default function useScrollValue(select) {
  // Pre-rendering at build time has no window: start at the top of the page (0 reads as "not scrolled")
  const [value, setValue] = useState(() => (typeof window === 'undefined' ? 0 : select()));

  useEffect(() => {
    // At most once per frame, after the scroll animations have written their styles, so reading the scroll
    // position never forces the browser to recalculate the layout in the middle of a frame
    let frame = 0;
    const read = () => { frame = 0; setValue(select()); };
    const update = () => { if (!frame) frame = requestAnimationFrame(read); };
    read();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [select]);

  return value;
}
