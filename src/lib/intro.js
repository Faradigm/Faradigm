// The opening intro (components/Intro.jsx) says when it starts uncovering the page, so the home film can hold
// its first scene until visitors can actually see it.
const EVENT = 'faradigm:intro-out';
let out = false;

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
