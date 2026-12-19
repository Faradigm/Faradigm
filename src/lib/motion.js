import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ScrambleTextPlugin } from 'gsap/ScrambleTextPlugin';
import { useGSAP } from '@gsap/react';

// GSAP for the page animations, loaded on every page: ScrollTrigger and ScrambleText (used on Home and Contact).
// Plugins only one page uses register in that page's own chunk (SplitText: AboutSections.jsx). Plugins register in the
// browser only: the pre-render runs these modules in Node, where the markup must come out fully visible.
if (typeof window !== 'undefined') {
  // 17 Dec 2026 (lag on phones): as it registers, ScrollTrigger starts an empty requestAnimationFrame loop that never
  // ends (_rafBugFix, a workaround for old Firefox). Any frame asked for makes the browser restyle every running CSS
  // animation, so that loop alone kept a phone's main thread busy on every page, even one standing still. That single
  // request is declined here (a tiny function that only asks for itself again); Firefox keeps it. If a GSAP update
  // renames or changes it, nothing matches and the library simply runs as it ships.
  const raf = window.requestAnimationFrame;
  const endless = (fn) => { const s = String(fn); return s.length < 160 && s.includes('requestAnimationFrame('); };
  if (!/firefox/i.test(navigator.userAgent)) window.requestAnimationFrame = (fn) => (endless(fn) ? 0 : raf.call(window, fn));
  gsap.registerPlugin(ScrollTrigger, ScrambleTextPlugin, useGSAP);
  window.requestAnimationFrame = raf;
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
 * A pulse of current running along a line for ever: `carrier` fills the line and holds the pulse at its start, so moving
 * the carrier by its own full length takes the pulse to the line's end. `run`: seconds along the line, fading in and out
 * over the first and last 0.4 s; `rest`: seconds until the next one. The browser runs it by itself (no script, no layout),
 * and it stops while `trigger` is off screen. (Until 17 Dec 2026 GSAP moved the pulse's left/top, which made the browser
 * lay the page out again on every frame.) Returns the cleanup.
 */
export function currentPulse(carrier, trigger, { axis = 'x', run, rest, delay = 0 }) {
  const total = run + rest;
  const at = (s) => s / total;
  const end = axis === 'x' ? 'translateX(100%)' : 'translateY(100%)';
  const timing = { duration: total * 1000, delay: delay * 1000, iterations: Infinity };
  const anims = [
    carrier.animate([{ transform: 'none', easing: 'cubic-bezier(.455,.03,.515,.955)' }, { transform: end, offset: at(run) }, { transform: end }], timing),
    carrier.animate([{ opacity: 0, easing: 'ease-out' }, { opacity: 1, offset: at(0.4) }, { opacity: 1, offset: at(run - 0.4), easing: 'ease-out' }, { opacity: 0, offset: at(run) }, { opacity: 0 }], timing),
  ];
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(([e]) => anims.forEach((a) => (e.isIntersecting ? a.play() : a.pause()))) : null;
  io?.observe(trigger);
  return () => { io?.disconnect(); anims.forEach((a) => a.cancel()); };
}

/**
 * The blur a headline's letters and the copy sharpen out of as a page opens, for a gsap.from(). Not on phones (17 Dec
 * 2026): blurring every letter again on every frame is the heaviest thing a phone can be asked to do. They still spin, rise and fade in.
 */
export const blurIn = (px) => (window.matchMedia('(max-width: 767px)').matches ? {} : { filter: `blur(${px}px)`, clearProps: 'filter' });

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
