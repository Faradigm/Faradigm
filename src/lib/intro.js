// The opening intro (components/Intro.jsx) says when it starts uncovering the page, so the home film can hold
// its first scene until visitors can actually see it.
const EVENT = 'faradigm:intro-out';
let out = false;

/**
 * True when the visitor already saw the pre-rendered page before the app started (phones, home page: index.html and
 * scripts/prerender.mjs, data-early). Read when this module loads, before the app replaces that HTML. Entrance
 * animations that would hide what is already on screen are skipped then.
 */
export const shownEarly = typeof document !== 'undefined'
  && !!document.querySelector('#root[data-early]')
  && window.matchMedia('(max-width: 767px)').matches;

/** True once the page is visible: the intro is leaving, finished, was skipped, or never played. */
export const introOut = () => out;

export function markIntroOut() {
  if (out) return;
  out = true;
  window.dispatchEvent(new Event(EVENT));
}

/** Calls `fn` once the intro starts uncovering the page; returns the unsubscribe. */
export function onIntroOut(fn) {
  window.addEventListener(EVENT, fn);
  return () => window.removeEventListener(EVENT, fn);
}
