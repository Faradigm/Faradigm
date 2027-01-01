import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/motion.js';
import { introOut, onIntroOut } from '../lib/intro.js';

/**
 * Smooth scrolling for mouse wheels and trackpads (Lenis). A wheel moves the page in steps of about 100 px; Lenis
 * glides between them, so every scroll-linked animation glides too instead of jumping. It runs on GSAP's clock, so
 * the page position and the animations update in the same frame. Touch screens keep their own (already smooth)
 * scrolling, and so does anyone who asks their device for reduced motion. It holds still while the opening intro
 * covers the page, and every page change starts it afresh at the new position.
 */
export default function SmoothScroll() {
  const lenis = useRef(null);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return undefined;
    // lerp 0.18 (21 Nov 2026): the page follows the wheel within a few frames. It was duration 1.1 s, so every scroll
    // kept gliding for over a second after the wheel stopped, which felt laggy
    const l = new Lenis({
      lerp: 0.18, wheelMultiplier: 1, touchMultiplier: 1,
      // An open menu or pop-up scrolls itself, not the page behind it (hooks/useOverlay.js)
      prevent: () => document.documentElement.classList.contains('overlay-open'),
    });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    // 29 Dec 2026 (lag on laptops): it runs only while a wheel is moving the page. It used to ask for a frame all the
    // time, so on a page nobody touched the browser worked out every small animation again up to 120 times a second.
    // A wheel turn wakes it; about ten still frames later it sleeps again, and GSAP's clock with it
    let awake = false;
    let fresh = false;
    let still = 0;
    const tick = (time) => {
      const now = time * 1000;
      if (fresh) { fresh = false; l.time = now - 16; } // not the time it slept, or the glide would jump to its end
      l.raf(now);
      still = l.isScrolling === 'smooth' ? 0 : still + 1;
      if (still > 10) { awake = false; gsap.ticker.remove(tick); }
    };
    l.on('virtual-scroll', () => {
      still = 0;
      if (awake) return;
      awake = true;
      fresh = true;
      // first in the frame (true): the page is moved and read before the animations change it, so the browser lays it
      // out once a frame, not twice
      gsap.ticker.add(tick, false, true);
    });
    gsap.ticker.lagSmoothing(0);
    // The intro locks the page; Lenis waits for it, so wheel turns during the intro don't build up a jump
    let off;
    if (!introOut()) {
      l.stop();
      off = onIntroOut(() => l.start());
    }
    return () => {
      off?.();
      gsap.ticker.remove(tick);
      gsap.ticker.lagSmoothing(500, 33);
      l.destroy();
      lenis.current = null;
    };
  }, []);

  // A new page: drop any glide still running from the last one and pick up from where the page now is
  // (ScrollManager has already moved it to the top, or is scrolling to a #section)
  useEffect(() => {
    const l = lenis.current;
    if (!l) return;
    l.scrollTo(window.scrollY, { immediate: true, force: true });
    l.resize();
  }, [pathname]);

  return null;
}
