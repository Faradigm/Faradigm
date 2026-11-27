import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { useGSAP } from '@gsap/react';

// GSAP for the page animations, loaded on every page: ScrollTrigger and ScrambleText (used on Home and Contact).
// Plugins only one page uses register in that page's own chunk (SplitText: AboutSections.jsx). Plugins register in the
// browser only: the pre-render runs these modules in Node, where the markup must come out fully visible.
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, useGSAP);
  // Phones: the address bar showing and hiding resizes the window; that must not re-measure every scroll animation
  ScrollTrigger.config({ ignoreMobileResize: true });
}

// Animations are added under this media query only (gsap.matchMedia), so visitors who ask their device for
// reduced motion get the finished, static page.
export const MOTION = '(prefers-reduced-motion: no-preference)';
export const FINE = '(pointer: fine)';

/** The stroked shapes inside `scope`'s SVG icons, measured as length 1 so they can be drawn on with a dash offset. */
export function strokes(scope) {
  const els = Array.from(scope.querySelectorAll('svg path, svg circle, svg rect'));
  els.forEach((el) => el.setAttribute('pathLength', '1'));
  return els;
}

/**
 * Runs a looping animation only while `trigger` is on screen: off screen it would still change the page on every
 * frame, which makes scrolling the rest of the page lag. Returns the animation.
 */
export function playInView(anim, trigger) {
  const sync = (self) => anim.paused(!self.isActive);
  ScrollTrigger.create({ trigger, start: 'top bottom', end: 'bottom top', onToggle: sync, onRefresh: sync });
  return anim;
}

/**
 * An endless strip: `track` holds its content twice over, and slides left by half its width on a loop.
 * Scrolling speeds it up for a moment and flips its direction to follow the scroll. It stops while off screen.
 * Returns the loop tween.
 */
export function marquee(track, { duration = 30, reversed = false } = {}) {
  const loop = gsap.fromTo(track, { xPercent: reversed ? -50 : 0 }, { xPercent: reversed ? 0 : -50, duration, ease: 'none', repeat: -1 });
  let dir = 1;
  const settle = () => gsap.to(loop, { timeScale: dir, duration: 1.2, ease: 'power2.out', overwrite: true });
  ScrollTrigger.create({
    trigger: track,
    start: 'top bottom',
    end: 'bottom top',
    onToggle: (self) => loop.paused(!self.isActive),
    onRefresh: (self) => loop.paused(!self.isActive),
    onUpdate: (self) => {
      const v = self.getVelocity();
      if (v) dir = v > 0 ? 1 : -1;
      const boost = Math.min(Math.abs(v) / 300, 6);
      gsap.to(loop, { timeScale: dir * (1 + boost), duration: 0.2, overwrite: true, onComplete: settle });
    },
  });
  return loop;
}

export { gsap, ScrollTrigger, useGSAP };
