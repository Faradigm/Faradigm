import { useCallback } from 'react';
import { hasIntersectionObserver } from '../lib/env.js';

/**
 * Pauses every CSS animation inside the element while it is off screen (the `is-paused` class in
 * index.css), so looping effects cost nothing when nobody can see them. Toggles the class directly,
 * without re-rendering. Returns a ref callback, so it also works for elements that mount late
 * (e.g. once the catalogue has loaded); React calls the returned cleanup when the element goes away.
 */
export default function usePauseOffscreen() {
  return useCallback((el) => {
    if (!el || !hasIntersectionObserver) return undefined;
    const io = new IntersectionObserver(([e]) => el.classList.toggle('is-paused', !e.isIntersecting), { rootMargin: '100px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);
}
