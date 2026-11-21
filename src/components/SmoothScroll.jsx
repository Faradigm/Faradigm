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
    const l = new Lenis({ lerp: 0.18, wheelMultiplier: 1, touchMultiplier: 1 });
    lenis.current = l;
    l.on('scroll', ScrollTrigger.update);
    const tick = (time) => l.raf(time * 1000);
    gsap.ticker.add(tick);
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
